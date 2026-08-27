const MAX_FILE_SIZE = 10 * 1024 * 1024;
const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

type ExtractedQuestion = {
  number: string;
  text: string;
  marks: number | null;
  subparts: string[];
};

type ExtractionResult = {
  questions: ExtractedQuestion[];
};

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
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

  const prompt = `Extract every question from this question paper. Return only valid JSON matching this shape:
{
  "questions": [
    {
      "number": "1",
      "text": "Complete question text",
      "marks": 5,
      "subparts": ["sub-question text"]
    }
  ]
}

Rules:
- Preserve the original question numbering and wording.
- Include all sections and sub-questions.
- Use null for marks when they are not visible.
- Use an empty array when a question has no subparts.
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
