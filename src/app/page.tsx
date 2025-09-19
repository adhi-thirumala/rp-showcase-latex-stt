'use client';

import { useState } from 'react';
import RecordButton from '@/components/RecordButton';
import LaTeXEditor from '@/components/LaTeXEditor';
import LaTeXRenderer from '@/components/LaTeXRenderer';
import StatusIndicator from '@/components/StatusIndicator';
import ErrorBoundary from '@/components/ErrorBoundary';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [latexCode, setLatexCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <ErrorBoundary>
      <div className="container">
        <header className="header">
          <h1 className="title">Speech to LaTeX</h1>
          <p className="subtitle">Hold to record, release to convert</p>
        </header>
        
        <main className="main">
          <RecordButton
            isRecording={isRecording}
            isProcessing={isProcessing}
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
          
          <LaTeXRenderer 
            latexCode={latexCode}
          />
        </main>
      </div>
    </ErrorBoundary>
  );
}
