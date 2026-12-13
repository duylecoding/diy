import { Box, Expand, Eye, Wrench, X } from 'lucide-react';
import { getScrewById, SCREW_CATALOG } from '../../domain/palettes';
import type {
  FastenerJoint,
  FastenerWarning,
  ProjectPlan,
} from '../../domain/types';
import styles from './Inspector.module.css';

interface AssemblyInspectorProps {
  plan: ProjectPlan;
  warnings: FastenerWarning[];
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
  onUpdateFastener: (fastenerId: string, patch: Partial<FastenerJoint>) => void;
}

export function AssemblyInspector({
  plan,
  warnings,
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
  onUpdateFastener,
}: AssemblyInspectorProps) {
  const selectedAssembly = plan.assemblies.find(
    (a) => a.id === selectedAssemblyId,
  );

  const visibleParts = selectedAssembly
    ? plan.parts.filter((p) => p.assemblyId === selectedAssembly.id)
    : [];

  const visibleFasteners = selectedAssembly
    ? plan.fasteners.filter((f) => f.assemblyId === selectedAssembly.id)
    : plan.fasteners;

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
            {showFasteners ? 'Screws On' : 'Screws Off'}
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
        {selectedAssembly ? (
          <>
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
                  {explodeSelected ? 'Reassemble Section' : 'Break Into Pieces'}
                </button>
                <button
                  type="button"
                  className={`${styles.toggleBtn} ${
                    isolateSelected ? styles.toggleBtnActive : ''
                  }`}
                  onClick={onToggleIsolateSelected}
                >
                  <Eye size={13} />
                  {isolateSelected ? 'Show Whole Build' : 'Isolate'}
                </button>
              </div>
            </div>

            <div>
              <h3 className={styles.sectionTitle}>
                Pieces in Section ({visibleParts.length})
              </h3>
              <div className={styles.list}>
                {visibleParts.map((part) => (
                  <div key={part.id} className={styles.partCard}>
                    <span className={styles.partName}>{part.name}</span>
                    <div className={styles.partMeta}>
                      <span>{part.materialLabel}</span>
                      <span>
                        {part.size[0]}"×{part.size[1]}"×{part.size[2]}"
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className={styles.partCard}>
            <span className={styles.partName}>
              <Box size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Click any cabinet, shelf, or base in 3D
            </span>
            <p className={styles.desc}>
              Clicking a section pops it forward so you can break it into
              individual boards, inspect every cut, and tweak its screw plan.
            </p>
          </div>
        )}

        <div>
          <h3 className={styles.sectionTitle}>
            {selectedAssembly
              ? `Screw Plan for Section (${visibleFasteners.length})`
              : `All Fastener Joints (${visibleFasteners.length})`}
          </h3>
          <div className={styles.list}>
            {visibleFasteners.map((joint) => {
              const spec = getScrewById(joint.screwTypeId);
              const warn = warnings.find((w) => w.fastenerId === joint.id);
              return (
                <div
                  key={joint.id}
                  className={`${styles.fastenerCard} ${
                    warn?.severity === 'error' ? styles.fastenerCardError : ''
                  }`}
                >
                  <div className={styles.fastenerTitle}>
                    <span
                      className={styles.dot}
                      style={{ backgroundColor: spec.color }}
                    />
                    <span>{joint.label}</span>
                  </div>

                  <div className={styles.editorGrid}>
                    <select
                      aria-label={`Screw type for ${joint.label}`}
                      className={styles.select}
                      value={joint.screwTypeId}
                      onChange={(e) => {
                        const nextSpec = getScrewById(e.target.value);
                        onUpdateFastener(joint.id, {
                          screwTypeId: nextSpec.id,
                          lengthIn: nextSpec.lengthIn,
                        });
                      }}
                    >
                      {SCREW_CATALOG.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.shortLabel} ({s.lengthIn}")
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      aria-label={`Screw count for ${joint.label}`}
                      className={styles.numInput}
                      min={1}
                      max={300}
                      value={joint.count}
                      onChange={(e) =>
                        onUpdateFastener(joint.id, {
                          count: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                    />
                  </div>

                  <div className={styles.safeHint}>
                    Length: {joint.lengthIn}" · Max safe depth:{' '}
                    {joint.maxSafeDepthIn}" · Qty: {joint.count}×
                  </div>

                  {warn && <div className={styles.warningMsg}>{warn.message}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
