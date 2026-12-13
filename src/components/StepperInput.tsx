import styles from './StepperInput.module.css';

interface StepperInputProps {
  label?: string;
  ariaLabel?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  onChange: (next: number) => void;
}

export function StepperInput({
  label,
  ariaLabel,
  value,
  min = -Infinity,
  max = Infinity,
  step = 1,
  suffix,
  onChange,
}: StepperInputProps) {
  const clamp = (v: number) => {
    const rounded = Number(v.toFixed(2));
    return Math.min(max, Math.max(min, rounded));
  };

  return (
    <div className={styles.wrapper}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={styles.control}>
        <button
          type="button"
          className={styles.stepBtn}
          aria-label={`Decrease ${ariaLabel ?? label ?? 'value'}`}
          onClick={() => onChange(clamp(value - step))}
        >
          −
        </button>
        <input
          type="number"
          aria-label={ariaLabel ?? label}
          className={styles.input}
          value={value}
          step={step}
          min={Number.isFinite(min) ? min : undefined}
          max={Number.isFinite(max) ? max : undefined}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (Number.isFinite(parsed)) {
              onChange(clamp(parsed));
            }
          }}
        />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
        <button
          type="button"
          className={styles.stepBtn}
          aria-label={`Increase ${ariaLabel ?? label ?? 'value'}`}
          onClick={() => onChange(clamp(value + step))}
        >
          +
        </button>
      </div>
    </div>
  );
}
