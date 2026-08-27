# VedaAI - Hiring Challenge 

VedaAI is an AI-assisted exam review workspace. Upload a question paper and a student's answer sheet, then let the application extract questions, map answers to their questions, generate concise feedback, and highlight the mapped answer in the answer-sheet preview.

## Features

- Upload a question paper and answer sheet as PDF files.
- Validate file sizes up to 10 MB per file.
- Display uploaded-file metadata, including filename, size, and PDF page count.
- Remove and replace uploaded files before processing.
- Extract questions, marks, subparts, and original numbering with Gemini.
- Match answers from the answer sheet to extracted questions.
- Generate short, question-specific AI feedback.
- Highlight the selected answer in the PDF or image preview.
- Navigate between Questions and Answer Sheet views on mobile.
- Use a responsive desktop two-column results layout.
- Store the latest result in session storage and the latest answer file in IndexedDB.
- Provide functional navigation pages for the main workspace sections.

## Requirements

- Node.js 20 or later
- npm
- A Google Gemini API key

## Getting Started

Install the dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
GOOGLE_API_KEY=your_google_gemini_api_key
```

The API route also accepts `GEMINI_API_KEY` if that variable is already used in your environment. Keep the key server-side and do not expose it in client-side code.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

## Application Workflow

1. Visit the home page at `/`.
2. If no result exists, select `Visit Uploads` to open `/exams`.
3. Upload both the question paper and answer sheet.
4. Confirm both files are displayed in their upload cells.
5. Select `Start Mapping`.
6. The server sends both documents to Gemini for question extraction and answer mapping.
7. After processing completes, the application redirects to `/`.
8. Select a question to view its feedback and highlight the matching answer.
9. On mobile, selecting a question opens the Answer Sheet tab automatically.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Empty state or saved extraction results |
| `/exams` | Question paper and answer sheet upload workflow |
| `/api/extract-questions` | Server-side Gemini extraction and answer mapping endpoint |
| `/classroom` | My Classroom workspace placeholder |
| `/assignments` | Assignments workspace placeholder |
| `/library` | My Library workspace placeholder |
| `/settings` | Settings workspace placeholder |
| `/school` | School workspace placeholder |
| `/notifications` | Notifications workspace placeholder |
| `/profile` | Profile workspace placeholder |
| `/help` | Help and Support workspace placeholder |
| `/toolkit` | AI Teacher's Toolkit workspace placeholder |

## API Endpoint

### `POST /api/extract-questions`

Accepts `multipart/form-data` with these fields:

- `questionPaper`: the question paper file
- `answerSheet`: the student's answer sheet file

Successful responses have this structure:

```json
{
	"questions": [
		{
			"number": "1",
			"text": "Complete question text",
			"marks": 5,
			"subparts": [],
			"answer": "The student's answer mapped to this question",
			"feedback": "Correct and clearly explained.",
			"answerBox": {
				"page": 1,
				"x": 0.1,
				"y": 0.2,
				"width": 0.8,
				"height": 0.12
			}
		}
	]
}
```

`answerBox` uses normalized decimal coordinates between `0` and `1`. The origin is the top-left of the answer-sheet page. The application also normalizes older percentage-based and common bounding-box formats when loading saved results.

## Storage

The current browser session stores:

- Extraction results in `sessionStorage` under `veda-extraction-result`.
- The latest answer file in an IndexedDB database named `veda-answer-files`.

These values are local to the browser and are not a replacement for persistent account or server storage. Clearing browser data removes the saved result and answer preview.

## Project Structure

```text
app/
	api/extract-questions/route.ts  Gemini extraction and answer mapping
	exams/page.tsx                  Upload and processing workflow
	[slug]/page.tsx                 Functional placeholder destinations
	page.tsx                        Home results and empty state
	layout.tsx                      Shared layout, navigation, and font setup
	globals.css                     Global styles and design tokens
components/
	Navbar.tsx                      Top navigation and mobile menu trigger
	Sidebar.tsx                     Desktop and mobile application navigation
	UploadComponent.tsx             File upload, metadata, and removal UI
	ui/                             Shared interface primitives
public/
	veda.jpg                        Sidebar logo and favicon image
```

## Scripts

```bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run start     # Start the production server
npm run lint      # Run ESLint
```

## Technology

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Google Gemini 2.5 Flash
- PDF.js for client-side PDF rendering and answer highlighting
- IndexedDB for the local answer-file preview
- Inter font loaded through `next/font/google`

## Important Notes

- Gemini must be able to read both uploaded documents to produce reliable mappings and answer locations.
- Highlight accuracy depends on the model returning a correct `answerBox` for the selected answer.
- PDF previews render the page containing the selected answer. Image previews use the same normalized overlay coordinates.
- The current result is stored only in the active browser session.
- The API currently limits each uploaded file to 10 MB.

## Production Build

Run the following before deploying:

```bash
npm run lint
npm run build
```

Set `GOOGLE_API_KEY` in the production environment before starting the application with `npm run start`.

