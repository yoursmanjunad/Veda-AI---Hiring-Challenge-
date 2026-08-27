const MAX_FILE_SIZE = 10 * 1024 * 1024;
const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

type ExtractedQuestion = {
  number: string;
  text: string;
  marks: number | null;
  subparts: string[];
  answer: string;
  feedback: string;
  answerBox: {
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
  } | null;
};

type ExtractionResult = {
  questions: ExtractedQuestion[];
};

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

function parseAnswerBox(value: unknown) {
  if (Array.isArray(value) && value.length === 4) {
    const [x, y, right, bottom] = value.map(Number);
    value = { x, y, width: right - x, height: bottom - y, page: 1 };
  }
  if (!value || typeof value !== "object") return null;

  const box = value as Record<string, unknown>;
  const x = Number(box.x ?? box.left ?? box.xMin);
  const y = Number(box.y ?? box.top ?? box.yMin);
  const right = Number(box.right ?? box.xMax);
  const bottom = Number(box.bottom ?? box.yMax);
  const width = Number(box.width ?? (Number.isFinite(right) ? right - x : NaN));
  const height = Number(box.height ?? (Number.isFinite(bottom) ? bottom - y : NaN));
  const coordinates = [x, y, width, height];
  if (coordinates.some((coordinate) => !Number.isFinite(coordinate))) return null;

  const scale = coordinates.every((coordinate) => coordinate >= 0 && coordinate <= 1)
    ? 100
    : 1;
  const normalized = coordinates.map((coordinate) => coordinate * scale);
  const [normalizedX, normalizedY, normalizedWidth, normalizedHeight] = normalized;
  if (normalizedWidth <= 0 || normalizedHeight <= 0) return null;

  return {
    page: Math.max(1, Math.round(Number(box.page) || 1)),
    x: Math.max(0, Math.min(100, normalizedX)),
    y: Math.max(0, Math.min(100, normalizedY)),
    width: Math.max(0, Math.min(100 - normalizedX, normalizedWidth)),
    height: Math.max(0, Math.min(100 - normalizedY, normalizedHeight)),
  };
}

function parseModelJson(text: string): ExtractionResult {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  const parsed = JSON.parse(cleaned) as Partial<ExtractionResult>;

  if (!Array.isArray(parsed.questions)) {
    throw new Error("Gemini returned an invalid questions JSON structure.");
  }

  return {
    questions: parsed.questions.map((question, index) => ({
      number: String(question?.number ?? index + 1),
      text: String(question?.text ?? ""),
      marks: typeof question?.marks === "number" ? question.marks : null,
      subparts: Array.isArray(question?.subparts)
        ? question.subparts.map(String)
        : [],
      answer: String(question?.answer ?? "Answer not found."),
      feedback: String(question?.feedback ?? "No feedback available."),
      answerBox: parseAnswerBox(question?.answerBox),
    })),
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_API_KEY ?? process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return errorResponse("Gemini API key is not configured on the server.", 500);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("The upload request could not be read.", 400);
  }

  const questionPaper = formData.get("questionPaper");
  const answerSheet = formData.get("answerSheet");

  if (!(questionPaper instanceof File) || !(answerSheet instanceof File)) {
    return errorResponse("Upload both a question paper and an answer sheet.", 400);
  }

  if (questionPaper.size === 0 || answerSheet.size === 0) {
    return errorResponse("Uploaded files cannot be empty.", 400);
  }

  if (questionPaper.size > MAX_FILE_SIZE || answerSheet.size > MAX_FILE_SIZE) {
    return errorResponse("Each file must be 10 MB or smaller.", 413);
  }

  const mimeType = questionPaper.type || "application/pdf";
  const questionPaperData = Buffer.from(await questionPaper.arrayBuffer()).toString(
    "base64",
  );
  const answerMimeType = answerSheet.type || "application/pdf";
  const answerSheetData = Buffer.from(await answerSheet.arrayBuffer()).toString(
    "base64",
  );

  const prompt = `Extract every question from the question paper, find its matching answer in the answer sheet, and give concise AI feedback on that answer. Return only valid JSON matching this shape:
{
  "questions": [
    {
      "number": "1",
      "text": "Complete question text",
      "marks": 5,
      "subparts": ["sub-question text"],
      "answer": "The student's answer mapped to this question",
      "feedback": "Correct and clearly explained.",
      "answerBox": { "page": 1, "x": 0.1, "y": 0.2, "width": 0.8, "height": 0.12 }
    }
  ]
}

Rules:
- Preserve the original question numbering and wording.
- Include all sections and sub-questions.
- Use null for marks when they are not visible.
- Use an empty array when a question has no subparts.
- Match answers by question number and structure, even when the answer sheet uses handwriting or spacing differences.
- Use "Answer not found." when a question has no matching answer.
- Return answerBox as the answer's bounding rectangle on the answer sheet, using 1-based page and percentage coordinates from the top-left; return null when the answer is not visible.
- Return answerBox coordinates as decimals from 0 to 1, where x/y are the top-left and width/height are the box size relative to the full page; return null when the answer is not visible.
- Keep feedback to one short sentence, specific to the mapped answer, and do not invent details that are not visible.
- Do not include explanations or markdown fences.`;

  const geminiResponse = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: questionPaperData,
              },
            },
            {
              text: "Answer sheet:",
            },
            {
              inlineData: {
                mimeType: answerMimeType,
                data: answerSheetData,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!geminiResponse.ok) {
    const details = await geminiResponse.text();
    console.error("Gemini extraction failed:", details);
    return errorResponse("Gemini could not process the question paper.", 502);
  }

  try {
    const responseData = (await geminiResponse.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const modelText = responseData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!modelText) {
      return errorResponse("Gemini returned an empty extraction.", 502);
    }

    return Response.json(parseModelJson(modelText));
  } catch (error) {
    console.error("Invalid Gemini extraction response:", error);
    return errorResponse("Gemini returned unreadable question data.", 502);
  }
}
