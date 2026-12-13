import { useState } from 'react';
import { X } from 'lucide-react';
import {
  STARTER_TEMPLATES,
  type StarterTemplateId,
} from '../../domain/projectStore';
import styles from './NewProjectModal.module.css';

interface NewProjectModalProps {
  onCreateTemplate: (templateId: StarterTemplateId, customTitle: string) => void;
  onClose: () => void;
}

export function NewProjectModal({
  onCreateTemplate,
  onClose,
}: NewProjectModalProps) {
  const [customTitle, setCustomTitle] = useState('');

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

        <div className={styles.body}>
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
      </div>
    </div>
  );
}
