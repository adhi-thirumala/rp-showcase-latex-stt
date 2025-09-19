# Electron Speech-to-LaTeX App Design Document

## Project Overview

**Objective**: Build a prototype Electron application for a hackathon that records speech, transcribes it using OpenAI's GPT-4o API, converts the transcription to LaTeX code using Gemini 1.5 Flash, and displays the result in a syntax-highlighted editor.

**Design Aesthetic**: Modern Next.js-inspired interface with black background and green gradient accents.

## Design Philosophy & Principles

### 1. **User Experience (UX) Philosophy**
- **Simplicity First**: One-button operation - hold to record, release to process
- **Immediate Feedback**: Visual indicators for recording, processing, and completion states
- **Error Recovery**: Graceful handling of API failures with user-friendly messages
- **Accessibility**: Keyboard shortcuts, screen reader support, high contrast mode
- **Performance**: Sub-3 second processing time from speech to LaTeX

### 2. **Technical Architecture Philosophy**
- **Modular Design**: Separate concerns - UI, audio processing, API integration, state management
- **Error Boundaries**: Isolate failures to prevent app crashes
- **Type Safety**: Full TypeScript implementation for reliability
- **Security First**: API keys in environment variables, no hardcoded secrets
- **Cross-Platform**: Single codebase for Windows, macOS, and Linux

### 3. **Code Quality Philosophy**
- **Clean Code**: Self-documenting function names, minimal comments
- **Single Responsibility**: Each function/component has one clear purpose
- **DRY Principle**: Reusable hooks and utilities
- **Testability**: Pure functions, dependency injection, mockable APIs
- **Performance**: Lazy loading, memoization, efficient re-renders

### 4. **Hackathon-Specific Philosophy**
- **Rapid Prototyping**: Focus on core functionality, polish later
- **Demo-Ready**: Impressive visual effects and smooth animations
- **Cost-Effective**: Minimal API usage costs for extended demos
- **Portable**: Easy setup and deployment for judges
- **Extensible**: Clear architecture for future enhancements

### 5. **Audio Processing Philosophy**
- **Quality Over Speed**: High-quality audio capture for better transcription
- **Noise Reduction**: Built-in echo cancellation and noise suppression
- **Format Optimization**: Efficient audio compression for API calls
- **Memory Management**: Clean up audio streams and temporary files
- **Permission Handling**: Graceful microphone permission requests

### 6. **API Integration Philosophy**
- **Resilient**: Retry logic, timeout handling, fallback strategies
- **Efficient**: Batch processing, request optimization
- **Monitoring**: Usage tracking, error logging, performance metrics
- **Cost-Aware**: Token counting, usage alerts, budget controls
- **Rate Limiting**: Respect API limits, implement backoff strategies

## Technology Stack

### Core Technologies
- **Electron**: Cross-platform desktop app framework
- **Next.js**: React framework for modern UI components
- **TypeScript**: Type-safe JavaScript development
- **Node.js**: JavaScript runtime for Electron

### Key Dependencies
- **OpenAI SDK**: For both Whisper transcription and Gemini LaTeX generation (via OpenAI-compatible endpoint)
- **Monaco Editor**: VS Code's editor component for syntax highlighting
- **Web Audio API**: For microphone recording
- **Electron Builder**: For packaging and distribution

### Cost-Effective Model Selection
- **Speech-to-Text**: `gpt-4o` model (~$0.006 per minute of audio)
- **Text-to-LaTeX**: `gemini-1.5-flash` model (~$0.00075 per 1K tokens) - extremely cheap

## Project Structure

```
rp-showcase-latex-stt/
├── package.json
├── electron/
│   ├── main.ts              # Electron main process
│   └── preload.ts           # Preload script for security
├── src/
│   ├── pages/
│   │   └── index.tsx        # Main app page
│   ├── components/
│   │   ├── RecordButton.tsx # Press-and-hold record button
│   │   ├── LaTeXEditor.tsx # Monaco editor component
│   │   └── StatusIndicator.tsx # Recording/processing status
│   ├── hooks/
│   │   ├── useAudioRecording.ts # Audio recording logic
│   │   └── useOpenAI.ts     # OpenAI API integration
│   ├── styles/
│   │   └── globals.css      # Global styles with black/green theme
│   └── utils/
│       ├── audioUtils.ts    # Audio processing utilities
│       └── latexUtils.ts    # LaTeX formatting helpers
├── public/
└── dist/                    # Built application
```

## API Configuration and Cost Optimization

### OpenAI API Calls Required

#### 1. Speech-to-Text (GPT-4o)
```javascript
// API Endpoint: /v1/audio/transcriptions
const response = await openai.audio.transcriptions.create({
  file: audioFile,
  model: "gpt-4o",
  response_format: "text"
});
```
- **Model**: `gpt-4o` (better accuracy than Whisper)
- **Cost**: ~$0.006 per minute of audio
- **File Format**: Supports MP3, MP4, MPEG, MPGA, M4A, WAV, WEBM

#### 2. Text-to-LaTeX (Gemini 1.5 Flash via OpenAI-compatible API)
```javascript
// Using Gemini via OpenAI-compatible endpoint
const openai = new OpenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/'
});

const response = await openai.chat.completions.create({
  model: "gemini-1.5-flash",
  messages: [
    {
      role: "system",
      content: "You are a LaTeX expert. Convert the following text to clean, valid LaTeX code. Only output the LaTeX code, no explanations or markdown formatting."
    },
    {
      role: "user", 
      content: text
    }
  ],
  max_tokens: 500,
  temperature: 0.1
});
```
- **Model**: `gemini-1.5-flash` (extremely cheap)
- **Cost**: ~$0.00075 per 1K input tokens, ~$0.00075 per 1K output tokens
- **Why OpenAI-compatible**: Same code structure, 3x cheaper than GPT-3.5-turbo

### Cost Estimation for Hackathon
- **1 minute of audio**: ~$0.006 (Whisper)
- **500 tokens LaTeX generation**: ~$0.000375 (Gemini 1.5 Flash)
- **Total per use**: ~$0.006375 (less than 1 cent per recording)

### Environment Variables Configuration

#### Required Environment Variables:
- `OPENAI_API_KEY` - Your OpenAI API key for Whisper transcription
- `GOOGLE_AI_API_KEY` - Your Google AI API key for Gemini LaTeX generation

#### Environment Setup:
1. Create `.env.dev` file in project root:
```bash
# OpenAI API Key for Whisper transcription
OPENAI_API_KEY=your_openai_api_key_here

# Google AI API Key for Gemini LaTeX generation  
GOOGLE_AI_API_KEY=your_google_ai_api_key_here
```

2. Add to `.gitignore`:
```gitignore
# Environment variables
.env
.env.local
.env.dev
.env.production
```

3. Install dotenv package:
```bash
npm install dotenv
```

4. Load environment variables in Electron main process:
```typescript
// electron/main.ts
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.dev' });
```

## Detailed Step-by-Step Implementation Process

### Phase 1: Project Setup and Environment (Day 1 - 2 hours)

#### Step 1.1: Environment Preparation
```bash
# 1. Verify Node.js installation (v18+)
node --version
npm --version

# 2. Create project directory
mkdir speech-to-latex-app
cd speech-to-latex-app

# 3. Initialize package.json
npm init -y
```

#### Step 1.2: Core Dependencies Installation
```bash
# Install Electron and Next.js
npm install electron next react react-dom typescript @types/node @types/react @types/react-dom

# Install development dependencies
npm install --save-dev electron-builder concurrently wait-on cross-env

# Install runtime dependencies
npm install openai @monaco-editor/react monaco-editor next-themes dotenv

# Install additional utilities
npm install @types/dom-mediacapture-record
```

#### Step 1.3: Project Structure Creation
```bash
# Create directory structure
mkdir -p electron src/{components,hooks,styles,utils} public

# Create essential files
touch electron/main.ts electron/preload.ts
touch src/pages/index.tsx src/app/layout.tsx
touch .env.dev .gitignore
```

#### Step 1.4: Configuration Files Setup
```bash
# TypeScript configuration
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{"name": "next"}],
    "baseUrl": ".",
    "paths": {"@/*": ["./src/*"]}
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
EOF

# Next.js configuration
cat > next.config.js << 'EOF'
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
}

module.exports = nextConfig
EOF
```

### Phase 2: Electron Main Process Setup (Day 1 - 1 hour)

#### Step 2.1: Main Process Implementation
```typescript
// electron/main.ts
import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.dev' });

const __dirname = fileURLToPath(new URL('.', import.meta.url));
let mainWindow: BrowserWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#000000',
    show: false, // Don't show until ready
  });

  // Load Next.js app
  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../out/index.html'));
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
```

#### Step 2.2: Preload Script Implementation
```typescript
// electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Audio recording methods
  startRecording: () => ipcRenderer.invoke('start-recording'),
  stopRecording: () => ipcRenderer.invoke('stop-recording'),
  
  // API methods
  transcribeAudio: (audioData: ArrayBuffer) => 
    ipcRenderer.invoke('transcribe-audio', audioData),
  generateLaTeX: (text: string) => 
    ipcRenderer.invoke('generate-latex', text),
    
  // Utility methods
  getVersion: () => ipcRenderer.invoke('get-version'),
  showError: (message: string) => ipcRenderer.invoke('show-error', message),
});
```

### Phase 3: UI Components Development (Day 1-2 - 3 hours)

#### Step 3.1: Main App Layout
```typescript
// src/pages/index.tsx
import { useState } from 'react';
import RecordButton from '@/components/RecordButton';
import LaTeXEditor from '@/components/LaTeXEditor';
import StatusIndicator from '@/components/StatusIndicator';
import ErrorBoundary from '@/components/ErrorBoundary';
import styles from '@/styles/globals.css';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [latexCode, setLatexCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <ErrorBoundary>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Speech to LaTeX</h1>
          <p className={styles.subtitle}>Hold to record, release to convert</p>
        </header>
        
        <main className={styles.main}>
          <RecordButton
            isRecording={isRecording}
            onRecordingChange={setIsRecording}
            onProcessingChange={setIsProcessing}
            onLatexGenerated={setLatexCode}
            onError={setError}
          />
          
          <StatusIndicator 
            isRecording={isRecording}
            isProcessing={isProcessing}
            error={error}
          />
          
          <LaTeXEditor 
            value={latexCode}
            onChange={setLatexCode}
            disabled={isProcessing}
          />
        </main>
      </div>
    </ErrorBoundary>
  );
}
```

#### Step 3.2: Record Button Component
```typescript
// src/components/RecordButton.tsx
import { useState, useRef, useCallback } from 'react';
import { useAudioRecording } from '@/hooks/useAudioRecording';
import { useOpenAI } from '@/hooks/useOpenAI';
import styles from './RecordButton.module.css';

interface RecordButtonProps {
  isRecording: boolean;
  onRecordingChange: (recording: boolean) => void;
  onProcessingChange: (processing: boolean) => void;
  onLatexGenerated: (latex: string) => void;
  onError: (error: string | null) => void;
}

export default function RecordButton({
  isRecording,
  onRecordingChange,
  onProcessingChange,
  onLatexGenerated,
  onError,
}: RecordButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const { startRecording, stopRecording } = useAudioRecording();
  const { transcribeAudio, generateLaTeX } = useOpenAI();

  const handleMouseDown = useCallback(async () => {
    try {
      onError(null);
      await startRecording();
      onRecordingChange(true);
      setIsPressed(true);
    } catch (error) {
      onError(`Failed to start recording: ${error.message}`);
    }
  }, [startRecording, onRecordingChange, onError]);

  const handleMouseUp = useCallback(async () => {
    if (!isPressed) return;
    
    try {
      setIsPressed(false);
      onRecordingChange(false);
      onProcessingChange(true);
      
      const audioBlob = await stopRecording();
      if (!audioBlob) return;
      
      const transcription = await transcribeAudio(audioBlob);
      const latex = await generateLaTeX(transcription);
      
      onLatexGenerated(latex);
    } catch (error) {
      onError(`Processing failed: ${error.message}`);
    } finally {
      onProcessingChange(false);
    }
  }, [isPressed, stopRecording, transcribeAudio, generateLaTeX, onRecordingChange, onProcessingChange, onLatexGenerated, onError]);

  return (
    <button
      className={`${styles.recordButton} ${isPressed ? styles.pressed : ''}`}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      disabled={isProcessing}
      aria-label={isPressed ? 'Recording... Release to stop' : 'Hold to record'}
    >
      {isPressed ? 'Recording...' : 'Hold to Record'}
    </button>
  );
}
```

### Phase 4: Custom Hooks Implementation (Day 2 - 2 hours)

#### Step 4.1: Audio Recording Hook
```typescript
// src/hooks/useAudioRecording.ts
import { useState, useRef, useCallback } from 'react';

export function useAudioRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
          channelCount: 1,
        }
      });
      
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
    } catch (error) {
      throw new Error(`Microphone access denied: ${error.message}`);
    }
  }, []);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    if (!mediaRecorderRef.current || !isRecording) return null;
    
    return new Promise((resolve) => {
      mediaRecorderRef.current!.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: 'audio/webm;codecs=opus'
        });
        
        // Clean up
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
        
        setIsRecording(false);
        resolve(audioBlob);
      };
      
      mediaRecorderRef.current!.stop();
    });
  }, [isRecording]);

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
}
```

#### Step 4.2: OpenAI API Hook
```typescript
// src/hooks/useOpenAI.ts
import { useCallback } from 'react';

export function useOpenAI() {
  const transcribeAudio = useCallback(async (audioBlob: Blob): Promise<string> => {
    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const transcription = await window.electronAPI.transcribeAudio(arrayBuffer);
      return transcription;
    } catch (error) {
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }, []);

  const generateLaTeX = useCallback(async (text: string): Promise<string> => {
    try {
      const latex = await window.electronAPI.generateLaTeX(text);
      return latex;
    } catch (error) {
      throw new Error(`LaTeX generation failed: ${error.message}`);
    }
  }, []);

  return {
    transcribeAudio,
    generateLaTeX,
  };
}
```

### Phase 5: API Integration (Day 2 - 2 hours)

#### Step 5.1: Main Process API Handlers
```typescript
// Add to electron/main.ts
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

// Initialize API clients
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const geminiClient = new OpenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'
});

// Audio transcription handler
ipcMain.handle('transcribe-audio', async (event, audioData: ArrayBuffer) => {
  try {
    const tempPath = path.join(__dirname, 'temp_audio.webm');
    fs.writeFileSync(tempPath, Buffer.from(audioData));
    
    const audioFile = fs.createReadStream(tempPath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'gpt-4o',
      response_format: 'text'
    });
    
    fs.unlinkSync(tempPath);
    return transcription;
  } catch (error) {
    console.error('Transcription error:', error);
    throw error;
  }
});

// LaTeX generation handler
ipcMain.handle('generate-latex', async (event, text: string) => {
  try {
    const completion = await geminiClient.chat.completions.create({
      model: 'gemini-1.5-flash',
      messages: [
        {
          role: 'system',
          content: 'You are a LaTeX expert. Convert the following text to clean, valid LaTeX code. Only output the LaTeX code, no explanations or markdown formatting.'
        },
        {
          role: 'user',
          content: text
        }
      ],
      max_tokens: 500,
      temperature: 0.1
    });
    
    return completion.choices[0].message.content;
  } catch (error) {
    console.error('LaTeX generation error:', error);
    throw error;
  }
});
```

### Phase 6: Styling and Theming (Day 2-3 - 2 hours)

#### Step 6.1: Global Styles
```css
/* src/styles/globals.css */
:root {
  --primary-black: #000000;
  --primary-green: #00ff00;
  --gradient-green: linear-gradient(135deg, #00ff00, #00cc00);
  --accent-green: #00ff88;
  --text-white: #ffffff;
  --text-gray: #cccccc;
  --border-green: #00ff00;
  --error-red: #ff4444;
  --warning-yellow: #ffaa00;
}

* {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

html, body {
  max-width: 100vw;
  overflow-x: hidden;
  background: var(--primary-black);
  color: var(--text-white);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
}

.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  background: var(--primary-black);
}

.header {
  text-align: center;
  margin-bottom: 3rem;
}

.title {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  background: var(--gradient-green);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 1.2rem;
  color: var(--text-gray);
  font-weight: 300;
}

.main {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  width: 100%;
  max-width: 800px;
}
```

### Phase 7: Error Handling and Testing (Day 3 - 2 hours)

#### Step 7.1: Error Boundary Component
```typescript
// src/components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false })}>
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### Phase 8: Build and Deployment (Day 3 - 1 hour)

#### Step 8.1: Build Configuration
```json
// package.json scripts
{
  "scripts": {
    "dev": "concurrently \"next dev\" \"wait-on http://localhost:3000 && electron .\"",
    "build": "next build",
    "build:electron": "next build && electron-builder",
    "dist": "npm run build && electron-builder --publish=never",
    "start": "electron .",
    "type-check": "tsc --noEmit"
  }
}
```

#### Step 8.2: Testing Checklist
- [ ] Microphone permissions work on all platforms
- [ ] Audio recording quality is good
- [ ] API calls complete successfully
- [ ] Error handling works gracefully
- [ ] UI is responsive and accessible
- [ ] Build process works correctly
- [ ] App runs on Windows, macOS, and Linux

## Detailed Implementation Plan

### Phase 1: Project Setup and Environment

#### 1.1 Initialize Project
```bash
# Create project directory
mkdir speech-to-latex-app
cd speech-to-latex-app

# Initialize Node.js project
npm init -y
```

#### 1.2 Install Core Dependencies
```bash
# Electron and Next.js
npm install electron next react react-dom typescript @types/node @types/react @types/react-dom

# Development dependencies
npm install --save-dev electron-builder concurrently wait-on cross-env

# OpenAI integration
npm install openai

# Monaco Editor
npm install @monaco-editor/react monaco-editor

# Audio recording
npm install @types/dom-mediacapture-record
```

#### 1.3 Configure TypeScript
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### Phase 2: Electron Configuration

#### 2.1 Main Process (electron/main.ts)
```typescript
import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

let mainWindow: BrowserWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#000000',
  });

  // Load Next.js app in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(join(__dirname, '../out/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
```

#### 2.2 Preload Script (electron/preload.ts)
```typescript
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Audio recording methods
  startRecording: () => ipcRenderer.invoke('start-recording'),
  stopRecording: () => ipcRenderer.invoke('stop-recording'),
  
  // OpenAI API methods
  transcribeAudio: (audioData: ArrayBuffer) => 
    ipcRenderer.invoke('transcribe-audio', audioData),
  generateLaTeX: (text: string) => 
    ipcRenderer.invoke('generate-latex', text),
});
```

### Phase 3: UI Components

#### 3.1 Main App Component (src/pages/index.tsx)
```typescript
import { useState } from 'react';
import RecordButton from '@/components/RecordButton';
import LaTeXEditor from '@/components/LaTeXEditor';
import StatusIndicator from '@/components/StatusIndicator';
import styles from '@/styles/globals.css';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [latexCode, setLatexCode] = useState('');

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Speech to LaTeX</h1>
      
      <RecordButton
        isRecording={isRecording}
        onRecordingChange={setIsRecording}
        onProcessingChange={setIsProcessing}
        onLatexGenerated={setLatexCode}
      />
      
      <StatusIndicator 
        isRecording={isRecording}
        isProcessing={isProcessing}
      />
      
      <LaTeXEditor 
        value={latexCode}
        onChange={setLatexCode}
      />
    </div>
  );
}
```

#### 3.2 Record Button Component (src/components/RecordButton.tsx)
```typescript
import { useState, useRef } from 'react';
import styles from './RecordButton.module.css';

interface RecordButtonProps {
  isRecording: boolean;
  onRecordingChange: (recording: boolean) => void;
  onProcessingChange: (processing: boolean) => void;
  onLatexGenerated: (latex: string) => void;
}

export default function RecordButton({
  isRecording,
  onRecordingChange,
  onProcessingChange,
  onLatexGenerated,
}: RecordButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleMouseDown = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: 'audio/webm;codecs=opus' 
        });
        
        onProcessingChange(true);
        
        try {
          // Convert to ArrayBuffer for API
          const arrayBuffer = await audioBlob.arrayBuffer();
          
          // Transcribe audio
          const transcription = await window.electronAPI.transcribeAudio(arrayBuffer);
          
          // Generate LaTeX
          const latex = await window.electronAPI.generateLaTeX(transcription);
          
          onLatexGenerated(latex);
        } catch (error) {
          console.error('Error processing audio:', error);
        } finally {
          onProcessingChange(false);
        }
        
        // Clean up
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      onRecordingChange(true);
      setIsPressed(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const handleMouseUp = () => {
    if (mediaRecorderRef.current && isPressed) {
      mediaRecorderRef.current.stop();
      onRecordingChange(false);
      setIsPressed(false);
    }
  };

  return (
    <button
      className={`${styles.recordButton} ${isPressed ? styles.pressed : ''}`}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {isPressed ? 'Recording...' : 'Hold to Record'}
    </button>
  );
}
```

#### 3.3 LaTeX Editor Component (src/components/LaTeXEditor.tsx)
```typescript
import { Editor } from '@monaco-editor/react';
import { useTheme } from 'next-themes';

interface LaTeXEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export default function LaTeXEditor({ value, onChange }: LaTeXEditorProps) {
  const { theme } = useTheme();

  return (
    <div className="latex-editor-container">
      <Editor
        height="400px"
        defaultLanguage="latex"
        value={value}
        onChange={(val) => onChange(val || '')}
        theme={theme === 'dark' ? 'vs-dark' : 'light'}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          wordWrap: 'on',
          automaticLayout: true,
          scrollBeyondLastLine: false,
        }}
      />
    </div>
  );
}
```

### Phase 4: Styling and Theme

#### 4.1 Global Styles (src/styles/globals.css)
```css
:root {
  --primary-black: #000000;
  --primary-green: #00ff00;
  --gradient-green: linear-gradient(135deg, #00ff00, #00cc00);
  --accent-green: #00ff88;
  --text-white: #ffffff;
  --text-gray: #cccccc;
  --border-green: #00ff00;
}

* {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

html,
body {
  max-width: 100vw;
  overflow-x: hidden;
  background: var(--primary-black);
  color: var(--text-white);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
}

.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  background: var(--primary-black);
}

.title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 3rem;
  background: var(--gradient-green);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.recordButton {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  border: 4px solid var(--border-green);
  background: var(--primary-black);
  color: var(--primary-green);
  font-size: 1.2rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.recordButton::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gradient-green);
  opacity: 0;
  transition: opacity 0.2s ease;
  border-radius: 50%;
}

.recordButton:hover::before {
  opacity: 0.1;
}

.recordButton.pressed {
  background: var(--gradient-green);
  color: var(--primary-black);
  transform: scale(0.95);
}

.recordButton.pressed::before {
  opacity: 0.2;
}

.latex-editor-container {
  width: 100%;
  max-width: 800px;
  margin-top: 2rem;
  border: 2px solid var(--border-green);
  border-radius: 8px;
  overflow: hidden;
}

.status-indicator {
  margin: 1rem 0;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.status-recording {
  background: var(--gradient-green);
  color: var(--primary-black);
  animation: pulse 1.5s infinite;
}

.status-processing {
  background: var(--accent-green);
  color: var(--primary-black);
  animation: spin 1s linear infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

### Phase 5: OpenAI Integration

#### 5.1 Main Process API Implementation (electron/main.ts)
```typescript
import { ipcMain } from 'electron';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.dev' });

// OpenAI client for Whisper transcription
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// OpenAI-compatible client for Gemini LaTeX generation
const geminiClient = new OpenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/'
});

// Handle audio transcription
ipcMain.handle('transcribe-audio', async (event, audioData: ArrayBuffer) => {
  try {
    // Save audio data to temporary file
    const tempPath = path.join(__dirname, 'temp_audio.webm');
    fs.writeFileSync(tempPath, Buffer.from(audioData));
    
    // Create file object for OpenAI API
    const audioFile = fs.createReadStream(tempPath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'gpt-4o',
      response_format: 'text'
    });
    
    // Clean up temp file
    fs.unlinkSync(tempPath);
    
    return transcription;
  } catch (error) {
    console.error('Transcription error:', error);
    throw error;
  }
});

// Handle LaTeX generation
ipcMain.handle('generate-latex', async (event, text: string) => {
  try {
    const completion = await geminiClient.chat.completions.create({
      model: 'gemini-1.5-flash',
      messages: [
        {
          role: 'system',
          content: 'You are a LaTeX expert. Convert the following text to clean, valid LaTeX code. Only output the LaTeX code, no explanations or markdown formatting.'
        },
        {
          role: 'user',
          content: text
        }
      ],
      max_tokens: 500,
      temperature: 0.1
    });
    
    return completion.choices[0].message.content;
  } catch (error) {
    console.error('LaTeX generation error:', error);
    throw error;
  }
});
```

### Phase 5: OpenAI Integration

#### 5.1 Audio Recording Hook (src/hooks/useAudioRecording.ts)
```typescript
import { useState, useRef, useCallback } from 'react';

export function useAudioRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  }, []);

  const stopRecording = useCallback(async () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsProcessing(true);

      return new Promise<Blob>((resolve) => {
        mediaRecorderRef.current!.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, {
            type: 'audio/webm;codecs=opus'
          });
          resolve(audioBlob);
        };
      });
    }
    return null;
  }, [isRecording]);

  return {
    isRecording,
    isProcessing,
    startRecording,
    stopRecording,
    setIsProcessing,
  };
}
```

#### 5.2 OpenAI API Hook (src/hooks/useOpenAI.ts)
```typescript
import { useCallback } from 'react';

export function useOpenAI() {
  const transcribeAudio = useCallback(async (audioBlob: Blob): Promise<string> => {
    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const transcription = await window.electronAPI.transcribeAudio(arrayBuffer);
      return transcription;
    } catch (error) {
      console.error('Error transcribing audio:', error);
      throw error;
    }
  }, []);

  const generateLaTeX = useCallback(async (text: string): Promise<string> => {
    try {
      const latex = await window.electronAPI.generateLaTeX(text);
      return latex;
    } catch (error) {
      console.error('Error generating LaTeX:', error);
      throw error;
    }
  }, []);

  return {
    transcribeAudio,
    generateLaTeX,
  };
}
```

### Phase 6: Package.json Configuration

```json
{
  "name": "speech-to-latex-app",
  "version": "1.0.0",
  "description": "Electron app that converts speech to LaTeX code",
  "main": "electron/main.js",
  "scripts": {
    "dev": "concurrently \"next dev\" \"wait-on http://localhost:3000 && electron .\"",
    "build": "next build",
    "build:electron": "next build && electron-builder",
    "dist": "npm run build && electron-builder --publish=never",
    "start": "electron .",
    "type-check": "tsc --noEmit"
  },
  "build": {
    "appId": "com.yourcompany.speech-to-latex",
    "productName": "Speech to LaTeX",
    "directories": {
      "output": "dist"
    },
    "files": [
      "out/**/*",
      "electron/**/*",
      "node_modules/**/*"
    ],
    "mac": {
      "category": "public.app-category.productivity"
    },
    "win": {
      "target": "nsis"
    },
    "linux": {
      "target": "AppImage"
    }
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "concurrently": "^8.0.0",
    "cross-env": "^7.0.0",
    "electron": "^27.0.0",
    "electron-builder": "^24.0.0",
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "typescript": "^5.0.0",
    "wait-on": "^7.0.0"
  },
  "dependencies": {
    "@monaco-editor/react": "^4.6.0",
    "monaco-editor": "^0.44.0",
    "next-themes": "^0.2.0",
    "openai": "^4.0.0"
  }
}
```

## Implementation Commands

### Setup Commands
```bash
# 1. Initialize project
mkdir speech-to-latex-app
cd speech-to-latex-app
npm init -y

# 2. Install dependencies
npm install electron next react react-dom typescript @types/node @types/react @types/react-dom
npm install --save-dev electron-builder concurrently wait-on cross-env
npm install openai @monaco-editor/react monaco-editor next-themes dotenv

# 3. Create project structure
mkdir -p electron src/{components,hooks,styles,utils} public

# 4. Create .gitignore file
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
.pnp
.pnp.js

# Environment variables
.env
.env.local
.env.dev
.env.production

# Next.js
.next/
out/

# Electron
dist/
build/

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
jspm_packages/

# Optional npm cache directory
.npm

# Optional eslint cache
.eslintcache

# Microbundle cache
.rpt2_cache/
.rts2_cache_cjs/
.rts2_cache_es/
.rts2_cache_umd/

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env.test

# parcel-bundler cache (https://parceljs.org/)
.cache
.parcel-cache

# next.js build output
.next

# nuxt.js build output
.nuxt

# vuepress build output
.vuepress/dist

# Serverless directories
.serverless

# FuseBox cache
.fusebox/

# DynamoDB Local files
.dynamodb/

# TernJS port file
.tern-port

# Stores VSCode versions used for testing VSCode extensions
.vscode-test
EOF

# 5. Initialize Next.js
npx next@latest init . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

### Development Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Package Electron app
npm run dist

# Type checking
npm run type-check
```

## Security Considerations

1. **API Key Management**: Store OpenAI API keys securely using environment variables
2. **Audio Data**: Process audio locally before sending to API
3. **Context Isolation**: Use Electron's context isolation for security
4. **CSP Headers**: Implement Content Security Policy headers

## Performance Optimizations

1. **Audio Compression**: Use efficient audio codecs (Opus)
2. **Lazy Loading**: Load Monaco Editor only when needed
3. **Memory Management**: Clean up audio streams and chunks
4. **Debouncing**: Prevent multiple simultaneous API calls

## Testing Strategy

1. **Unit Tests**: Test individual components and hooks
2. **Integration Tests**: Test audio recording and API integration
3. **E2E Tests**: Test complete user workflow
4. **Cross-platform Testing**: Test on Windows, macOS, and Linux

## Deployment

1. **Code Signing**: Sign applications for distribution
2. **Auto-updater**: Implement automatic updates
3. **Installer Creation**: Create platform-specific installers
4. **Distribution**: Package for app stores or direct download

## Future Enhancements

1. **Real-time Transcription**: Live transcription during recording
2. **LaTeX Preview**: Live preview of rendered LaTeX
3. **Export Options**: Export to PDF, Word, etc.
4. **Voice Commands**: Voice-controlled editing
5. **Collaboration**: Real-time collaborative editing

## Troubleshooting

### Common Issues
1. **Microphone Permissions**: Ensure proper permissions on all platforms
2. **Audio Format**: Check browser support for audio formats
3. **API Limits**: Implement rate limiting and error handling
4. **Memory Leaks**: Monitor audio recording memory usage

### Debug Commands
```bash
# Check Electron version
npx electron --version

# Debug mode
npm run dev -- --inspect

# Check audio devices
npx electron . --audio-devices
```

This comprehensive design document provides all the necessary information to build the Electron speech-to-LaTeX application with modern Next.js aesthetics and robust functionality.
