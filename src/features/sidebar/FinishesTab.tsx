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
  currentHex,
  onPickPreset,
  onPickCustom,
}: {
  title: string;
  options: SwatchOption[];
  selectedId: string;
  currentHex: string;
  onPickPreset: (opt: SwatchOption) => void;
  onPickCustom: (hex: string) => void;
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
            onClick={() => onPickPreset(opt)}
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

      <div className={styles.customColorRow}>
        <label className={styles.customColorLabel}>
          <input
            type="color"
            aria-label={`Custom color for ${title}`}
            className={styles.colorPicker}
            value={currentHex}
            onChange={(e) => onPickCustom(e.target.value)}
          />
          <span>Custom Color</span>
        </label>
        <span className={styles.swatchCode}>{currentHex.toUpperCase()}</span>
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
        currentHex={finish.paintHex}
        onPickPreset={(opt) =>
          onChangeFinish({ ...finish, paintId: opt.id, paintHex: opt.hex })
        }
        onPickCustom={(hex) =>
          onChangeFinish({ ...finish, paintId: 'custom', paintHex: hex })
        }
      />
      <SwatchGroup
        title="Desktop Wood Slab"
        options={WOOD_SWATCHES}
        selectedId={finish.woodId}
        currentHex={finish.woodHex}
        onPickPreset={(opt) =>
          onChangeFinish({ ...finish, woodId: opt.id, woodHex: opt.hex })
        }
        onPickCustom={(hex) =>
          onChangeFinish({ ...finish, woodId: 'custom', woodHex: hex })
        }
      />
      <SwatchGroup
        title="Pulls & Piano Hinge"
        options={HARDWARE_SWATCHES}
        selectedId={finish.hardwareId}
        currentHex={finish.hardwareHex}
        onPickPreset={(opt) =>
          onChangeFinish({
            ...finish,
            hardwareId: opt.id,
            hardwareHex: opt.hex,
          })
        }
        onPickCustom={(hex) =>
          onChangeFinish({ ...finish, hardwareId: 'custom', hardwareHex: hex })
        }
      />
    </>
  );
}
