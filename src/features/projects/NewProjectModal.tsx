import { useState } from 'react';
import { Check, Copy, LayoutGrid, Sparkles, X } from 'lucide-react';
import {
  buildNewProjectAiPrompt,
  type NewProjectPromptInputs,
} from '../../domain/aiPromptBuilder';
import {
  compileBlockPlanJson,
  extractBlockPlanJson,
} from '../../domain/blueprintSchema';
import { parseMarkdownToWorkspace } from '../../domain/planParser';
import {
  STARTER_TEMPLATES,
  type StarterTemplateId,
  type WorkspaceProject,
} from '../../domain/projectStore';
import styles from './NewProjectModal.module.css';

interface NewProjectModalProps {
  onCreateTemplate: (templateId: StarterTemplateId, customTitle: string) => void;
  onImportProject: (project: WorkspaceProject) => void;
  onClose: () => void;
}

export function NewProjectModal({
  onCreateTemplate,
  onImportProject,
  onClose,
}: NewProjectModalProps) {
  const [mode, setMode] = useState<'ai' | 'templates'>('ai');
  const [customTitle, setCustomTitle] = useState('');
  const [copied, setCopied] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [parseErrors, setParseErrors] = useState<string[]>([]);

  const [inputs, setInputs] = useState<NewProjectPromptInputs>({
    projectGoal: '',
    roomWidthFt: '13',
    roomDepthFt: '15',
    ceilingHeightFt: '9',
    wallAndFloor: 'Warm off-white drywall, oak hardwood floor',
    doorsAndWindows: 'Front wall window, right wall door',
    colorsAndStyle: 'Sage green cabinets, white oak wood top, matte black pulls',
  });

  const handleCopyPrompt = async () => {
    const prompt = buildNewProjectAiPrompt(inputs);
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      // fallback ignored in non-clipboard environments
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRenderAiResponse = () => {
    if (!aiResponse.trim()) return;
    const rawJson = extractBlockPlanJson(aiResponse);
    if (rawJson) {
      const compiled = compileBlockPlanJson(rawJson);
      if (compiled.errors.length > 0) {
        setParseErrors(compiled.errors);
        return;
      }
      if (compiled.project) {
        setParseErrors([]);
        onImportProject(compiled.project);
        onClose();
        return;
      }
    }
    // Fallback to generic markdown parser if no blockplan block was included
    const project = parseMarkdownToWorkspace(aiResponse, 'AI DIY Plan');
    setParseErrors([]);
    onImportProject(project);
    onClose();
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Start a new DIY project"
      onClick={onClose}
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Start New DIY Project</h2>
          <button
            type="button"
            className={styles.closeBtn}
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.modeTabs}>
          <button
            type="button"
            className={`${styles.modeTab} ${
              mode === 'ai' ? styles.modeTabActive : ''
            }`}
            onClick={() => setMode('ai')}
          >
            <Sparkles size={14} />
            Design with Any AI (1-to-1)
          </button>
          <button
            type="button"
            className={`${styles.modeTab} ${
              mode === 'templates' ? styles.modeTabActive : ''
            }`}
            onClick={() => setMode('templates')}
          >
            <LayoutGrid size={14} />
            Starter Blueprints
          </button>
        </div>

        {mode === 'ai' ? (
          <div className={styles.bodyScroll}>
            <p className={styles.helperText}>
              Fill in your room &amp; idea below, copy the prompt into ChatGPT,
              Claude, or Gemini, then paste the AI&apos;s response back here to
              render it 1-to-1 in 3D.
            </p>

            <label className={styles.field}>
              <span className={styles.label}>1. What are you building?</span>
              <input
                type="text"
                className={styles.input}
                placeholder="e.g. Built-in mudroom bench with 4 lockers and upper cubbies"
                value={inputs.projectGoal}
                onChange={(e) =>
                  setInputs({ ...inputs, projectGoal: e.target.value })
                }
              />
            </label>

            <div className={styles.row3}>
              <label className={styles.field}>
                <span className={styles.label}>Room Width (ft)</span>
                <input
                  type="text"
                  className={styles.input}
                  value={inputs.roomWidthFt}
                  onChange={(e) =>
                    setInputs({ ...inputs, roomWidthFt: e.target.value })
                  }
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Room Depth (ft)</span>
                <input
                  type="text"
                  className={styles.input}
                  value={inputs.roomDepthFt}
                  onChange={(e) =>
                    setInputs({ ...inputs, roomDepthFt: e.target.value })
                  }
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Ceiling (ft)</span>
                <input
                  type="text"
                  className={styles.input}
                  value={inputs.ceilingHeightFt}
                  onChange={(e) =>
                    setInputs({ ...inputs, ceilingHeightFt: e.target.value })
                  }
                />
              </label>
            </div>

            <label className={styles.field}>
              <span className={styles.label}>2. Walls, Floor &amp; Finishes</span>
              <input
                type="text"
                className={styles.input}
                value={inputs.wallAndFloor}
                onChange={(e) =>
                  setInputs({ ...inputs, wallAndFloor: e.target.value })
                }
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>
                3. Doors, Windows &amp; Clearances
              </span>
              <input
                type="text"
                className={styles.input}
                value={inputs.doorsAndWindows}
                onChange={(e) =>
                  setInputs({ ...inputs, doorsAndWindows: e.target.value })
                }
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>4. Colors &amp; Materials</span>
              <input
                type="text"
                className={styles.input}
                value={inputs.colorsAndStyle}
                onChange={(e) =>
                  setInputs({ ...inputs, colorsAndStyle: e.target.value })
                }
              />
            </label>

            <div className={styles.actionRow}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => void handleCopyPrompt()}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Prompt Copied!' : 'Copy Prompt for AI'}
              </button>
            </div>

            <label className={styles.field}>
              <span className={styles.label}>
                5. Paste AI&apos;s Response (with ```blockplan block)
              </span>
              <textarea
                className={styles.textarea}
                placeholder="Paste the full Markdown or ```blockplan JSON from ChatGPT / Claude / Gemini..."
                value={aiResponse}
                onChange={(e) => setAiResponse(e.target.value)}
              />
            </label>

            {parseErrors.length > 0 && (
              <div className={styles.errorBox}>
                <strong>Blueprint Validation Issues:</strong>
                {parseErrors.map((err) => (
                  <div key={err}>• {err}</div>
                ))}
              </div>
            )}

            <button
              type="button"
              className={styles.primaryBtn}
              onClick={handleRenderAiResponse}
            >
              Render 3D Project in New Tab
            </button>
          </div>
        ) : (
          <div className={styles.bodyScroll}>
            <label className={styles.field}>
              <span className={styles.label}>Project Name (Optional)</span>
              <input
                type="text"
                className={styles.input}
                placeholder="e.g. Master Bedroom Bookshelf, Garage Wall..."
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
              />
            </label>

            <div className={styles.field}>
              <span className={styles.label}>Pick a Starter Blueprint</span>
              <div className={styles.templateGrid}>
                {STARTER_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className={styles.templateCard}
                    onClick={() => onCreateTemplate(tpl.id, customTitle)}
                  >
                    <span className={styles.tplName}>{tpl.name}</span>
                    <span className={styles.tplDesc}>{tpl.description}</span>
                    <span className={styles.tplSpecs}>{tpl.specs}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
