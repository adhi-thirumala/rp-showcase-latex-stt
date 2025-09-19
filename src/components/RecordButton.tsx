'use client';

import { useState, useCallback, useRef } from 'react';
import { useAudioRecording } from '@/hooks/useAudioRecording';
import { useOpenAI } from '@/hooks/useOpenAI';

interface RecordButtonProps {
  isRecording: boolean;
  isProcessing: boolean;
  onRecordingChange: (recording: boolean) => void;
  onProcessingChange: (processing: boolean) => void;
  onLatexGenerated: (latex: string) => void;
  onError: (error: string | null) => void;
}

export default function RecordButton({
  isRecording,
  isProcessing,
  onRecordingChange,
  onProcessingChange,
  onLatexGenerated,
  onError,
}: RecordButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { startRecording, stopRecording } = useAudioRecording();
  const { transcribeAudio, generateLaTeX } = useOpenAI();

  const handleMouseDown = useCallback(async () => {
    try {
      onError(null);
      await startRecording();
      onRecordingChange(true);
      setIsPressed(true);
    } catch (error) {
      onError(`Failed to start recording: ${error instanceof Error ? error.message : String(error)}`);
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
      onError(`Processing failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      onProcessingChange(false);
    }
  }, [isPressed, stopRecording, transcribeAudio, generateLaTeX, onRecordingChange, onProcessingChange, onLatexGenerated, onError]);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      onError(null);
      onProcessingChange(true);
      
      console.log('📁 File uploaded:', {
        name: file.name,
        size: file.size,
        type: file.type
      });

      const transcription = await transcribeAudio(file);
      const latex = await generateLaTeX(transcription);
      
      onLatexGenerated(latex);
    } catch (error) {
      onError(`File processing failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      onProcessingChange(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [transcribeAudio, generateLaTeX, onProcessingChange, onLatexGenerated, onError]);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className="recordButtonContainer">
      <button
        className={`recordButton ${isPressed ? 'pressed' : ''}`}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        disabled={isProcessing}
        aria-label={isPressed ? 'Recording... Release to stop' : 'Hold to record'}
      >
        {isPressed ? 'Recording...' : 'Hold to Record'}
      </button>
      
      <div className="orDivider">or</div>
      
      <button
        className="uploadButton"
        onClick={handleUploadClick}
        disabled={isProcessing}
        aria-label="Upload audio file"
      >
        📁 Upload Audio File
      </button>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
    </div>
  );
}
