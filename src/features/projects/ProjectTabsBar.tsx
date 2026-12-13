import { FolderKanban, Plus, X } from 'lucide-react';
import type { WorkspaceProject } from '../../domain/projectStore';
import styles from './ProjectTabsBar.module.css';

interface ProjectTabsBarProps {
  projects: WorkspaceProject[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  onCloseProject: (id: string) => void;
  onOpenNewModal: () => void;
}

export function ProjectTabsBar({
  projects,
  activeProjectId,
  onSelectProject,
  onCloseProject,
  onOpenNewModal,
}: ProjectTabsBarProps) {
  return (
    <div className={styles.bar} role="tablist" aria-label="Open DIY projects">
      {projects.map((proj) => {
        const isActive = proj.id === activeProjectId;
        return (
          <div
            key={proj.id}
            role="tab"
            aria-selected={isActive}
            tabIndex={0}
            className={`${styles.tab} ${isActive ? styles.tabActive : ''}`}
            onClick={() => onSelectProject(proj.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                onSelectProject(proj.id);
              }
            }}
          >
            <FolderKanban size={13} />
            <span className={styles.tabTitle}>{proj.plan.title}</span>
            {projects.length > 1 && (
              <button
                type="button"
                className={styles.closeTabBtn}
                aria-label={`Close ${proj.plan.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseProject(proj.id);
                }}
              >
                <X size={11} />
              </button>
            )}
          </div>
        );
      })}

      <button
        type="button"
        className={styles.newBtn}
        onClick={onOpenNewModal}
      >
        <Plus size={13} />
        New Project
      </button>
    </div>
  );
}
