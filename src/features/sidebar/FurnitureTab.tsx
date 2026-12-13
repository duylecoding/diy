import { Plus, RotateCw, Trash2 } from 'lucide-react';
import { StepperInput } from '../../components/StepperInput';
import { FURNITURE_CATALOG } from '../../domain/furnitureCatalog';
import type { FurnitureItem, FurnitureKind } from '../../domain/types';
import styles from './Sidebar.module.css';

interface FurnitureTabProps {
  items: FurnitureItem[];
  onAddFurniture: (kind: FurnitureKind) => void;
  onUpdateFurniture: (id: string, patch: Partial<FurnitureItem>) => void;
  onRemoveFurniture: (id: string) => void;
}

export function FurnitureTab({
  items,
  onAddFurniture,
  onUpdateFurniture,
  onRemoveFurniture,
}: FurnitureTabProps) {
  return (
    <>
      <div>
        <h2 className={styles.sectionTitle}>Add Room Furniture</h2>
        <div className={styles.swatchGrid}>
          {FURNITURE_CATALOG.map((tpl) => (
            <button
              key={tpl.kind}
              type="button"
              className={styles.swatchBtn}
              onClick={() => onAddFurniture(tpl.kind)}
            >
              <Plus size={14} />
              <span className={styles.swatchMeta}>
                <span className={styles.swatchName}>{tpl.name}</span>
                <span className={styles.swatchCode}>
                  {tpl.size[0]}"×{tpl.size[2]}"
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>
          Placed in Room ({items.length})
        </h2>
        {items.length === 0 ? (
          <div className={styles.card}>
            <p className={styles.phaseSummary}>
              Add furniture above, then use the <strong>Move</strong> tool in
              the 3D toolbar to drag items across the floor.
            </p>
          </div>
        ) : (
          <div className={styles.furnList}>
            {items.map((item) => (
              <div key={item.id} className={styles.card}>
                <div className={styles.furnHeader}>
                  <span className={styles.furnTitle}>{item.name}</span>
                  <div className={styles.furnActions}>
                    <input
                      type="color"
                      aria-label={`Color for ${item.name}`}
                      className={styles.colorPicker}
                      value={item.colorHex}
                      onChange={(e) =>
                        onUpdateFurniture(item.id, { colorHex: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className={styles.iconBtn}
                      title="Rotate 45°"
                      onClick={() =>
                        onUpdateFurniture(item.id, {
                          rotationDeg: (item.rotationDeg + 45) % 360,
                        })
                      }
                    >
                      <RotateCw size={12} />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      title="Remove"
                      onClick={() => onRemoveFurniture(item.id)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <div className={styles.fieldGrid}>
                  <StepperInput
                    label="Left-Right (X)"
                    ariaLabel={`${item.name} X position`}
                    value={item.xIn}
                    step={2}
                    suffix='"'
                    onChange={(xIn) => onUpdateFurniture(item.id, { xIn })}
                  />
                  <StepperInput
                    label="From Wall (Z)"
                    ariaLabel={`${item.name} Z position`}
                    value={item.zIn}
                    step={2}
                    suffix='"'
                    onChange={(zIn) => onUpdateFurniture(item.id, { zIn })}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
