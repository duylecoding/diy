import {
  HARDWARE_SWATCHES,
  PAINT_SWATCHES,
  WOOD_SWATCHES,
  type SwatchOption,
} from '../../domain/palettes';
import type { FinishSelection } from '../../domain/types';
import styles from './Sidebar.module.css';

interface FinishesTabProps {
  finish: FinishSelection;
  onChangeFinish: (next: FinishSelection) => void;
}

function SwatchGroup({
  title,
  options,
  selectedId,
  onPick,
}: {
  title: string;
  options: SwatchOption[];
  selectedId: string;
  onPick: (id: string) => void;
}) {
  return (
    <div>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <div className={styles.swatchGrid}>
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className={`${styles.swatchBtn} ${
              selectedId === opt.id ? styles.swatchBtnActive : ''
            }`}
            onClick={() => onPick(opt.id)}
          >
            <span
              className={styles.swatchDot}
              style={{ backgroundColor: opt.hex }}
            />
            <span className={styles.swatchMeta}>
              <span className={styles.swatchName}>{opt.name}</span>
              <span className={styles.swatchCode}>{opt.code}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FinishesTab({ finish, onChangeFinish }: FinishesTabProps) {
  return (
    <>
      <SwatchGroup
        title="Cabinet & Bookcase Paint"
        options={PAINT_SWATCHES}
        selectedId={finish.paintId}
        onPick={(paintId) => onChangeFinish({ ...finish, paintId })}
      />
      <SwatchGroup
        title="Desktop Wood Slab"
        options={WOOD_SWATCHES}
        selectedId={finish.woodId}
        onPick={(woodId) => onChangeFinish({ ...finish, woodId })}
      />
      <SwatchGroup
        title="Pulls & Piano Hinge"
        options={HARDWARE_SWATCHES}
        selectedId={finish.hardwareId}
        onPick={(hardwareId) => onChangeFinish({ ...finish, hardwareId })}
      />
    </>
  );
}
