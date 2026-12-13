import { useRef, useState } from 'react';
import { Check, Copy, FileUp } from 'lucide-react';
import { buildEditProjectAiPrompt } from '../../domain/aiPromptBuilder';
import {
  compileBlockPlanJson,
  extractBlockPlanJson,
} from '../../domain/blueprintSchema';
import {
  extractTextFromPdfBuffer,
  parseMarkdownToWorkspace,
} from '../../domain/planParser';
import type { WorkspaceProject } from '../../domain/projectStore';
import styles from './Sidebar.module.css';

interface ImportTabProps {
  currentProject: WorkspaceProject;
  onImportProject: (project: WorkspaceProject) => void;
  onResetDefault: () => void;
}

export function ImportTab({
  currentProject,
  onImportProject,
  onResetDefault,
}: ImportTabProps) {
  const [pastedText, setPastedText] = useState('');
  const [editRequest, setEditRequest] = useState('');
  const [copiedEdit, setCopiedEdit] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const importText = (text: string, sourceName: string) => {
    const rawJson = extractBlockPlanJson(text);
    if (rawJson) {
      const compiled = compileBlockPlanJson(rawJson);
      if (compiled.errors.length > 0) {
        setErrors(compiled.errors);
        setStatus(null);
        return;
      }
      if (compiled.project) {
        setErrors([]);
        onImportProject(compiled.project);
        setStatus(
          `Loaded "${compiled.project.plan.title}" (${compiled.project.plan.parts.length} blocks).`,
        );
        return;
      }
    }
    const project = parseMarkdownToWorkspace(text, sourceName);
    setErrors([]);
    onImportProject(project);
    setStatus(
      `Loaded "${project.plan.title}" (${project.plan.parts.length} blocks).`,
    );
  };

  const handleFile = async (file: File) => {
    const isPdf = file.name.toLowerCase().endsWith('.pdf');
    const text = isPdf
      ? extractTextFromPdfBuffer(await file.arrayBuffer())
      : await file.text();
    importText(text, file.name);
  };

  const handleCopyEditPrompt = async () => {
    const prompt = buildEditProjectAiPrompt(currentProject, editRequest);
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      // ignore clipboard errors in test env
    }
    setCopiedEdit(true);
    setTimeout(() => setCopiedEdit(false), 2000);
  };

  return (
    <>
      <div>
        <h2 className={styles.sectionTitle}>Edit Current Plan with AI</h2>
        <div className={styles.card}>
          <label className={styles.field}>
            <span className={styles.label}>What do you want to change?</span>
            <input
              type="text"
              className={styles.input}
              placeholder="e.g. Make desk 66&quot; wide and add a floating shelf"
              value={editRequest}
              onChange={(e) => setEditRequest(e.target.value)}
            />
          </label>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={() => void handleCopyEditPrompt()}
          >
            {copiedEdit ? (
              <Check size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            ) : (
              <Copy size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            )}
            {copiedEdit
              ? 'Copied Edit Prompt!'
              : 'Copy Current Plan for AI Edit'}
          </button>
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>Upload Plan (.md / .pdf / .json)</h2>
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
          <span>Drop Markdown, JSON, or PDF plan here</span>
          <span className={styles.swatchCode}>or click to browse</span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt,.pdf,.json"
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
          <span className={styles.label}>Or Paste AI Response / Markdown</span>
          <textarea
            className={styles.textarea}
            placeholder="Paste ```blockplan JSON or Markdown plan..."
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
          />
        </label>
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={() => {
            if (pastedText.trim()) importText(pastedText, 'Pasted Plan');
          }}
        >
          Generate 3D Project Tab
        </button>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => {
            onResetDefault();
            setStatus('Opened Built-In Library Desk blueprint.');
          }}
        >
          Open Built-In Library Desk Example
        </button>
        {errors.length > 0 && (
          <div className={styles.issueBox}>
            {errors.map((err) => (
              <div key={err}>• {err}</div>
            ))}
          </div>
        )}
        {status && <div className={styles.okBox}>{status}</div>}
      </div>
    </>
  );
}
