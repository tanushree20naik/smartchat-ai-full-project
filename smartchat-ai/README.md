# SmartChat AI

A general-purpose AI chatbot built with Next.js, React, Tailwind CSS, and the Google Gemini API.

## Features

- General-purpose chat using Gemini
- Conversation history within the current browser chat
- System instruction that defines assistant behavior
- Markdown rendering, including tables and code blocks
- Loading indicator and readable API error messages
- Responsive layout
- API key kept on the server in `.env.local`

## Requirements

- Node.js 20.9 or later
- npm
- A Gemini API key from Google AI Studio

## Setup

1. Open this project folder in VS Code.
2. Open the VS Code terminal in this folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` and rename the copy to `.env.local`.
5. Open `.env.local` and add your own key:

   ```env
   GEMINI_API_KEY=your_new_api_key
   GEMINI_MODEL=gemini-2.5-flash
   ```

   Keep the key private. Do not put it in `app/page.tsx`, do not share screenshots containing it, and do not commit `.env.local` to GitHub.

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open http://localhost:3000 in your browser.

## Change the Gemini model

The model name is configured in `.env.local` using `GEMINI_MODEL`. Use a model ID currently listed as available for your Google AI Studio API key. If you change this value, stop the server with `Ctrl + C` and run `npm run dev` again.

## Test

Try:
- `What is Artificial Intelligence?`
- `Explain Java loops with examples.`
- `Make a table comparing RAM and ROM.`

Then ask a follow-up question to check that earlier messages in the current chat are sent with the next request.

## GitHub submission

1. Create a new empty GitHub repository.
2. In the VS Code terminal, run:

   ```bash
   git init
   git add .
   git commit -m "Build SmartChat AI chatbot"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

3. Submit the repository URL and screenshots of the working chatbot.

`.gitignore` excludes `.env.local` and other environment files. Before pushing, run `git status` and make sure no API key file is listed.

## Project structure

```text
smartchat-ai/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

## Troubleshooting

- **Missing API key:** Confirm `.env.local` is in the root `smartchat-ai` folder (same level as `package.json`), then restart the dev server.
- **503 / temporarily busy:** Wait and retry. You can select another currently available Gemini model in AI Studio and update `GEMINI_MODEL`.
- **429 / quota:** Check your API quota and rate limits in Google AI Studio.
- **401 / 403:** Check that the key is valid and that the Gemini API is enabled for its project.
- **Module not found:** Run `npm install`.
