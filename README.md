# Speech to LaTeX Browser App

A Next.js web application that converts speech to LaTeX code using AI.

## Features

- **One-button recording**: Hold to record, release to process
- **Whisper transcription**: High-quality speech-to-text
- **GPT-4 LaTeX generation**: AI-powered text-to-LaTeX conversion
- **Syntax highlighting**: Monaco Editor with LaTeX support
- **Modern UI**: Black and green gradient theme

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file**:
   ```bash
   cp .env.local.example .env.local
   ```

3. **Add API key to `.env.local`**:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```
   Get your API key from: https://platform.openai.com/api-keys

4. **Run development server**:
   ```bash
   npm run dev
   ```

## Usage

1. Open your browser to http://localhost:3000
2. Click and hold the "Hold to Record" button
3. Speak your text
4. Release the button to process
5. View the generated LaTeX code in the editor

## Build

```bash
npm run build
npm run start
```

## Cost

- **Whisper transcription**: ~$0.006 per minute
- **GPT-4 LaTeX generation**: ~$0.03 per 1K tokens
- **Total per use**: Less than 1 cent per recording