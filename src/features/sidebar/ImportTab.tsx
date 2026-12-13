import { useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import {
  extractTextFromPdfBuffer,
  parseMarkdownToWorkspace,
} from '../../domain/planParser';
import type { WorkspaceProject } from '../../domain/projectStore';
import styles from './Sidebar.module.css';

interface ImportTabProps {
  onImportProject: (project: WorkspaceProject) => void;
  onResetDefault: () => void;
}

export function ImportTab({ onImportProject, onResetDefault }: ImportTabProps) {
  const [pastedText, setPastedText] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = async (file: File) => {
    const isPdf = file.name.toLowerCase().endsWith('.pdf');
    let text = '';
    if (isPdf) {
      const buf = await file.arrayBuffer();
      text = extractTextFromPdfBuffer(buf);
    } else {
      text = await file.text();
    }
    const project = parseMarkdownToWorkspace(text, file.name);
    onImportProject(project);
    setStatus(
      `Loaded "${project.plan.title}" (${project.plan.parts.length} blocks, ${project.furniture.length} furniture).`,
    );
  };

  const handleParsePasted = () => {
    if (!pastedText.trim()) return;
    const project = parseMarkdownToWorkspace(pastedText, 'Pasted Plan');
    onImportProject(project);
    setStatus(
      `Built "${project.plan.title}" (${project.plan.parts.length} blocks).`,
    );
  };

  return (
    <>
      <div>
        <h2 className={styles.sectionTitle}>Upload LLM Plan (.md / .pdf)</h2>
        <div
          className={styles.dropzone}
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file) void handleFile(file);
          }}
        >
          <FileUp size={22} />
          <span>Drop a Markdown, TXT, or PDF build plan here</span>
          <span className={styles.swatchCode}>or click to browse</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt,.pdf"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
        </div>
      </div>

      <div className={styles.card}>
        <label className={styles.field}>
          <span className={styles.label}>Or Paste Markdown Plan</span>
          <textarea
            className={styles.textarea}
            placeholder="# Garage Workbench&#10;96&quot; W x 36&quot; H x 24&quot; D&#10;Room: 13 x 15 ft&#10;### PHASE 1: Base &amp; Cabinets..."
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
          />
        </label>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={handleParsePasted}
        >
          Generate 3D Block Model
        </button>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => {
            onResetDefault();
            setStatus('Restored Built-In Library Desk blueprint.');
          }}
        >
          Load Built-In Library Desk Example
        </button>
        {status && <div className={styles.okBox}>{status}</div>}
      </div>
    </>
  );
}
