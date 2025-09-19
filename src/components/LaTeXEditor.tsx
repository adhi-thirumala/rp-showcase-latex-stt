'use client';

import { Editor } from '@monaco-editor/react';

interface LaTeXEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function LaTeXEditor({ value, onChange, disabled }: LaTeXEditorProps) {
  return (
    <div className="latexEditorContainer">
      <Editor
        height="400px"
        defaultLanguage="latex"
        value={value}
        onChange={(val) => onChange(val || '')}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          wordWrap: 'on',
          automaticLayout: true,
          scrollBeyondLastLine: false,
          readOnly: disabled,
        }}
      />
    </div>
  );
}
