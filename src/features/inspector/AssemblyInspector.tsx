import { useState } from 'react';
import { Box, Expand, Eye, Wrench, X } from 'lucide-react';
import { getScrewById } from '../../domain/palettes';
import type { ProjectPlan } from '../../domain/types';
import { AddModulePanel, type CustomBlockInput } from './AddModulePanel';
import styles from './Inspector.module.css';

interface AssemblyInspectorProps {
  plan: ProjectPlan;
  activePhase: number;
  selectedAssemblyId: string | null;
  explodeGlobal: number;
  explodeSelected: boolean;
  isolateSelected: boolean;
  showFasteners: boolean;
  onChangeExplodeGlobal: (val: number) => void;
  onToggleExplodeSelected: () => void;
  onToggleIsolateSelected: () => void;
  onToggleFasteners: () => void;
  onClearSelection: () => void;
  onAddCustomBlock?: (input: CustomBlockInput) => void;
}

export function AssemblyInspector({
  plan,
  activePhase,
  selectedAssemblyId,
  explodeGlobal,
  explodeSelected,
  isolateSelected,
  showFasteners,
  onChangeExplodeGlobal,
  onToggleExplodeSelected,
  onToggleIsolateSelected,
  onToggleFasteners,
  onClearSelection,
  onAddCustomBlock,
}: AssemblyInspectorProps) {
  const [cutDoneIds, setCutDoneIds] = useState<Record<string, boolean>>({});

  const selectedAssembly = plan.assemblies.find(
    (a) => a.id === selectedAssemblyId,
  );

  const visibleParts = selectedAssembly
    ? plan.parts.filter((p) => p.assemblyId === selectedAssembly.id)
    : plan.parts.filter((p) => p.phase === activePhase && p.role !== 'stud');

  const visibleFasteners = selectedAssembly
    ? plan.fasteners.filter((f) => f.assemblyId === selectedAssembly.id)
    : plan.fasteners.filter((f) => f.phase === activePhase);

  const toggleCutDone = (partId: string) => {
    setCutDoneIds((prev) => ({ ...prev, [partId]: !prev[partId] }));
  };

  const doneCount = visibleParts.filter((p) => cutDoneIds[p.id]).length;

  return (
    <aside className={styles.inspector}>
      <div className={styles.topControls}>
        <div className={styles.sliderHeader}>
          <span>Exploded CAD View</span>
          <span className={styles.sliderValue}>
            {Math.round(explodeGlobal * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.02}
          value={explodeGlobal}
          aria-label="Global explode amount"
          className={styles.slider}
          onChange={(e) => onChangeExplodeGlobal(parseFloat(e.target.value))}
        />
        <div className={styles.toggleRow}>
          <button
            type="button"
            className={`${styles.toggleBtn} ${
              showFasteners ? styles.toggleBtnActive : ''
            }`}
            onClick={onToggleFasteners}
          >
            <Wrench size={13} />
            {showFasteners ? 'Pins On' : 'Pins Off'}
          </button>
          <button
            type="button"
            className={styles.toggleBtn}
            onClick={() => onChangeExplodeGlobal(explodeGlobal > 0.1 ? 0 : 0.85)}
          >
            <Expand size={13} />
            {explodeGlobal > 0.1 ? 'Assemble' : 'Explode All'}
          </button>
        </div>
      </div>

      <div className={styles.body}>
        {onAddCustomBlock && (
          <AddModulePanel onAddCustomBlock={onAddCustomBlock} />
        )}

        {selectedAssembly ? (
          <div className={styles.selectedHeader}>
            <div className={styles.selectedTitleRow}>
              <h2 className={styles.selectedTitle}>{selectedAssembly.name}</h2>
              <button
                type="button"
                className={styles.closeBtn}
                aria-label="Close selection"
                onClick={onClearSelection}
              >
                <X size={16} />
              </button>
            </div>
            <p className={styles.desc}>{selectedAssembly.description}</p>
            <div className={styles.toggleRow}>
              <button
                type="button"
                className={`${styles.toggleBtn} ${
                  explodeSelected ? styles.toggleBtnActive : ''
                }`}
                onClick={onToggleExplodeSelected}
              >
                <Expand size={13} />
                {explodeSelected ? 'Reassemble' : 'Break Into Pieces'}
              </button>
              <button
                type="button"
                className={`${styles.toggleBtn} ${
                  isolateSelected ? styles.toggleBtnActive : ''
                }`}
                onClick={onToggleIsolateSelected}
              >
                <Eye size={13} />
                {isolateSelected ? 'Show All' : 'Isolate'}
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.partCard}>
            <div className={styles.partBody}>
              <span className={styles.partName}>
                <Box
                  size={13}
                  style={{ verticalAlign: 'middle', marginRight: 6 }}
                />
                Click any cabinet or shelf in 3D
              </span>
              <p className={styles.desc}>
                Showing Phase {activePhase} pieces below. Click any section in
                3D to pop it out and break it into individual boards.
              </p>
            </div>
          </div>
        )}

        <div>
          <h3 className={styles.sectionTitle}>
            {selectedAssembly
              ? `Pieces & Cut Checklist (${doneCount}/${visibleParts.length})`
              : `Phase ${activePhase} Cut Checklist (${doneCount}/${visibleParts.length})`}
          </h3>
          <div className={styles.list}>
            {visibleParts.map((part) => {
              const isDone = Boolean(cutDoneIds[part.id]);
              return (
                <label
                  key={part.id}
                  className={styles.partCard}
                  style={{ cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggleCutDone(part.id)}
                  />
                  <div className={styles.partBody}>
                    <span
                      className={isDone ? styles.partNameDone : styles.partName}
                    >
                      {part.name}
                    </span>
                    <div className={styles.partMeta}>
                      <span>{part.materialLabel}</span>
                      <span>
                        {part.size[0]}"×{part.size[1]}"×{part.size[2]}"
                      </span>
                    </div>
                    {part.notes && (
                      <span className={styles.partNote}>{part.notes}</span>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {visibleFasteners.length > 0 && (
          <div>
            <h3 className={styles.sectionTitle}>
              Fasteners Required ({visibleFasteners.length})
            </h3>
            <div className={styles.list}>
              {visibleFasteners.map((joint) => {
                const spec = getScrewById(joint.screwTypeId);
                return (
                  <div key={joint.id} className={styles.fastenerCard}>
                    <div className={styles.fastenerTitle}>
                      <span
                        className={styles.dot}
                        style={{ backgroundColor: spec.color }}
                      />
                      <span>{joint.label}</span>
                    </div>
                    <div className={styles.safeHint}>
                      {joint.count}× {spec.shortLabel} ({spec.lengthIn}")
                    </div>
                    {joint.notes && (
                      <span className={styles.partNote}>{joint.notes}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
