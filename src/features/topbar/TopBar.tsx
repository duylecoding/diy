import {
  AlertTriangle,
  Blocks,
  CheckCircle2,
  Download,
  Ruler,
  Upload,
} from 'lucide-react';
import type { ViewMode } from '../../domain/types';
import styles from './TopBar.module.css';

interface TopBarProps {
  title: string;
  subtitle: string;
  viewMode: ViewMode;
  showDimensions: boolean;
  issueCount: number;
  onChangeViewMode: (mode: ViewMode) => void;
  onToggleDimensions: () => void;
  onOpenImport: () => void;
  onExportPlan: () => void;
}

const MODES: { id: ViewMode; label: string }[] = [
  { id: 'solid', label: 'Block' },
  { id: 'xray', label: 'X-Ray' },
  { id: 'material', label: 'Material' },
];

export function TopBar({
  title,
  subtitle,
  viewMode,
  showDimensions,
  issueCount,
  onChangeViewMode,
  onToggleDimensions,
  onOpenImport,
  onExportPlan,
}: TopBarProps) {
  return (
    <header className={styles.header}>
      <div className={styles.brandGroup}>
        <div className={styles.logoMark}>
          <Blocks size={18} />
        </div>
        <div className={styles.titleWrap}>
          <h1 className={styles.title}>{title}</h1>
          <span className={styles.subtitle}>{subtitle}</span>
        </div>
      </div>

      <div className={styles.controls}>
        <div
          className={`${styles.alertPill} ${
            issueCount > 0 ? styles.alertErr : styles.alertOk
          }`}
        >
          {issueCount > 0 ? (
            <>
              <AlertTriangle size={13} />
              {issueCount} {issueCount === 1 ? 'Alert' : 'Alerts'}
            </>
          ) : (
            <>
              <CheckCircle2 size={13} />
              All Clear
            </>
          )}
        </div>

        <button
          type="button"
          className={`${styles.actionBtn} ${
            showDimensions ? styles.actionBtnActive : ''
          }`}
          aria-pressed={showDimensions}
          onClick={onToggleDimensions}
        >
          <Ruler size={13} />
          Measurements: {showDimensions ? 'ON' : 'OFF'}
        </button>

        <div className={styles.segmented} role="group" aria-label="View mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`${styles.segBtn} ${
                viewMode === m.id ? styles.segBtnActive : ''
              }`}
              onClick={() => onChangeViewMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={styles.actionBtn}
          onClick={onOpenImport}
        >
          <Upload size={13} />
          Import
        </button>

        <button
          type="button"
          className={styles.actionBtn}
          onClick={onExportPlan}
        >
          <Download size={13} />
          Export
        </button>
      </div>
    </header>
  );
}
