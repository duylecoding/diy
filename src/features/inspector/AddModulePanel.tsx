import { useState } from 'react';
import { Plus } from 'lucide-react';
import { StepperInput } from '../../components/StepperInput';
import type { MaterialRole } from '../../domain/types';
import styles from './Inspector.module.css';

export interface CustomBlockInput {
  name: string;
  role: MaterialRole;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
}

interface AddModulePanelProps {
  onAddCustomBlock: (input: CustomBlockInput) => void;
}

export function AddModulePanel({ onAddCustomBlock }: AddModulePanelProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Floating Shelf');
  const [role, setRole] = useState<MaterialRole>('wood');
  const [x, setX] = useState(36);
  const [y, setY] = useState(54);
  const [z, setZ] = useState(0);
  const [w, setW] = useState(48);
  const [h, setH] = useState(2);
  const [d, setD] = useState(10);

  if (!open) {
    return (
      <button
        type="button"
        className={styles.toggleBtn}
        onClick={() => setOpen(true)}
      >
        <Plus size={13} />
        Add Block / Shelf
      </button>
    );
  }

  return (
    <div className={styles.fastenerCard}>
      <div className={styles.selectedTitleRow}>
        <strong style={{ fontSize: 12 }}>Add Custom Block / Shelf</strong>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={() => setOpen(false)}
        >
          ✕
        </button>
      </div>

      <input
        type="text"
        aria-label="New block name"
        className={styles.select}
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Block name"
      />

      <select
        aria-label="New block material role"
        className={styles.select}
        value={role}
        onChange={(e) => setRole(e.target.value as MaterialRole)}
      >
        <option value="wood">Wood Slab</option>
        <option value="paint">Painted Cabinet / Shelf</option>
        <option value="trim">Primed Trim</option>
        <option value="framing">Framing Lumber</option>
        <option value="hardware">Hardware / Metal</option>
        <option value="concrete">Concrete / Stucco</option>
        <option value="stone">Stone / Brick</option>
        <option value="water">Pool Water</option>
        <option value="foliage">Trees / Shrubs</option>
        <option value="mulch">Mulch Bed</option>
        <option value="gravel">Pea Gravel</option>
        <option value="roof">Roof Shingles</option>
        <option value="light_fixture">12V Landscape Light</option>
      </select>

      <div className={styles.editorGrid}>
        <StepperInput label="X (Left)" value={x} step={1} suffix='"' onChange={setX} />
        <StepperInput label="W (Width)" value={w} min={1} step={1} suffix='"' onChange={setW} />
        <StepperInput label="Y (Floor)" value={y} min={0} step={1} suffix='"' onChange={setY} />
        <StepperInput label="H (Height)" value={h} min={0.5} step={0.5} suffix='"' onChange={setH} />
        <StepperInput label="Z (Wall)" value={z} min={0} step={1} suffix='"' onChange={setZ} />
        <StepperInput label="D (Depth)" value={d} min={0.5} step={0.5} suffix='"' onChange={setD} />
      </div>

      <button
        type="button"
        className={`${styles.toggleBtn} ${styles.toggleBtnActive}`}
        onClick={() => {
          onAddCustomBlock({
            name: name.trim() || 'Custom Block',
            role,
            x,
            y,
            z,
            w,
            h,
            d,
          });
          setOpen(false);
        }}
      >
        <Plus size={13} />
        Place in 3D Scene
      </button>
    </div>
  );
}
