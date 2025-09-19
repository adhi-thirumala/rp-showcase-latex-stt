import { useCallback } from 'react';

export function useOpenAI() {
  const transcribeAudio = useCallback(async (audioBlob: Blob): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.webm');
      formData.append('model', 'whisper-1');

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Transcription failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.text;
    } catch (error) {
      throw new Error(`Transcription failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, []);

  const generateLaTeX = useCallback(async (text: string): Promise<string> => {
    try {
      const response = await fetch('/api/generate-latex', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`LaTeX generation failed: ${response.statusText}`);
      }

      const result = await response.json();
      return result.latex;
    } catch (error) {
      throw new Error(`LaTeX generation failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, []);

  return {
    transcribeAudio,
    generateLaTeX,
  };
}
