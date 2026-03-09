import { useMemo } from 'react';
import Editor from '@monaco-editor/react';

const EDITOR_OPTIONS = {
  minimap: { enabled: false },
  fontSize: 14,
  lineNumbers: 'on',
  roundedSelection: true,
  scrollBeyondLastLine: false,
  wordWrap: 'on',
  padding: { top: 12 },
};

export function SQLEditor({ value, onChange }) {
  const options = useMemo(() => ({ ...EDITOR_OPTIONS }), []);

  return (
    <div className="sql-editor">
      <Editor
        height="220px"
        defaultLanguage="sql"
        value={value}
        onChange={onChange}
        options={options}
        loading={<span className="sql-editor__loading">Loading editor…</span>}
      />
    </div>
  );
}
