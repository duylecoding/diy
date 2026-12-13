import type { Assembly, PhaseInfo } from '../../domain/types';
import styles from './Sidebar.module.css';

interface PhasesTabProps {
  phases: PhaseInfo[];
  assemblies: Assembly[];
  activePhase: number;
  selectedAssemblyId: string | null;
  onChangePhase: (phase: number) => void;
  onSelectAssembly: (id: string | null) => void;
}

export function PhasesTab({
  phases,
  assemblies,
  activePhase,
  selectedAssemblyId,
  onChangePhase,
  onSelectAssembly,
}: PhasesTabProps) {
  const currentPhaseInfo =
    phases.find((p) => p.number === activePhase) ?? phases[phases.length - 1];

  return (
    <>
      <div>
        <h2 className={styles.sectionTitle}>Build Phase Scrubber</h2>
        <div className={styles.card}>
          <div className={styles.phaseRow}>
            {phases.map((p) => (
              <button
                key={p.number}
                type="button"
                className={`${styles.phasePill} ${
                  activePhase === p.number ? styles.phasePillActive : ''
                }`}
                onClick={() => onChangePhase(p.number)}
              >
                P{p.number}
              </button>
            ))}
          </div>
          {currentPhaseInfo && (
            <>
              <strong>
                Phase {currentPhaseInfo.number}: {currentPhaseInfo.title}
              </strong>
              <p className={styles.phaseSummary}>{currentPhaseInfo.summary}</p>
            </>
          )}
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>
          Sections (Click to Pop Out in 3D)
        </h2>
        <div className={styles.assemblyList}>
          {assemblies
            .filter((a) => a.phase <= activePhase)
            .map((asm) => {
              const isSelected = asm.id === selectedAssemblyId;
              return (
                <button
                  key={asm.id}
                  type="button"
                  className={`${styles.assemblyItem} ${
                    isSelected ? styles.assemblyItemActive : ''
                  }`}
                  onClick={() => onSelectAssembly(isSelected ? null : asm.id)}
                >
                  <span>{asm.name}</span>
                  <span className={styles.phaseTag}>P{asm.phase}</span>
                </button>
              );
            })}
        </div>
      </div>
    </>
  );
}
