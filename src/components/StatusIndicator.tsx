interface StatusIndicatorProps {
  isRecording: boolean;
  isProcessing: boolean;
  error: string | null;
}

export default function StatusIndicator({ 
  isRecording, 
  isProcessing, 
  error 
}: StatusIndicatorProps) {
  if (error) {
    return (
      <div className="statusIndicator error">
        <span>❌ {error}</span>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="statusIndicator processing">
        <span>⚡ Processing audio...</span>
      </div>
    );
  }

  if (isRecording) {
    return (
      <div className="statusIndicator recording">
        <span>🔴 Recording...</span>
      </div>
    );
  }

  return (
    <div className="statusIndicator idle">
      <span>Ready to record</span>
    </div>
  );
}
