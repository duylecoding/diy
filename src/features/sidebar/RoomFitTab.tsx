import type { RoomConfig, RoomFitReport } from '../../domain/types';
import { formatFeetInches } from '../../domain/validation';
import styles from './Sidebar.module.css';

interface RoomFitTabProps {
  room: RoomConfig;
  fit: RoomFitReport;
  onChangeRoom: (next: RoomConfig) => void;
}

export function RoomFitTab({ room, fit, onChangeRoom }: RoomFitTabProps) {
  const updateField = (key: keyof RoomConfig, value: number | boolean) => {
    onChangeRoom({ ...room, [key]: value });
  };

  return (
    <>
      <div>
        <h2 className={styles.sectionTitle}>Room Presets</h2>
        <div className={styles.presetRow}>
          <button
            type="button"
            className={styles.presetBtn}
            onClick={() =>
              onChangeRoom({
                ...room,
                widthIn: 126.5,
                depthIn: 180,
                heightIn: 139,
                rightDoorDistanceFromBackIn: 17,
              })
            }
          >
            Exact Alcove (126.5")
          </button>
          <button
            type="button"
            className={styles.presetBtn}
            onClick={() =>
              onChangeRoom({
                ...room,
                widthIn: 156, // 13 ft
                depthIn: 180, // 15 ft
                heightIn: 144, // 12 ft
                rightDoorDistanceFromBackIn: 20,
              })
            }
          >
            13' × 15' Room
          </button>
          <button
            type="button"
            className={styles.presetBtn}
            onClick={() =>
              onChangeRoom({
                ...room,
                widthIn: 120, // 10 ft (tight!)
                depthIn: 144, // 12 ft
                heightIn: 108, // 9 ft
                rightDoorDistanceFromBackIn: 14.5,
              })
            }
          >
            10' × 12' (Tight Test)
          </button>
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>Room Dimensions (Inches)</h2>
        <div className={styles.card}>
          <div className={styles.fieldGrid}>
            <label className={styles.field}>
              <span className={styles.label}>
                Width ({formatFeetInches(room.widthIn)})
              </span>
              <input
                type="number"
                className={styles.input}
                value={room.widthIn}
                min={48}
                max={360}
                step={0.5}
                onChange={(e) =>
                  updateField('widthIn', parseFloat(e.target.value) || 120)
                }
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>
                Depth ({formatFeetInches(room.depthIn)})
              </span>
              <input
                type="number"
                className={styles.input}
                value={room.depthIn}
                min={60}
                max={360}
                step={1}
                onChange={(e) =>
                  updateField('depthIn', parseFloat(e.target.value) || 156)
                }
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>
                Ceiling ({formatFeetInches(room.heightIn)})
              </span>
              <input
                type="number"
                className={styles.input}
                value={room.heightIn}
                min={72}
                max={200}
                step={0.5}
                onChange={(e) =>
                  updateField('heightIn', parseFloat(e.target.value) || 108)
                }
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Right Door Offset (")</span>
              <input
                type="number"
                className={styles.input}
                value={room.rightDoorDistanceFromBackIn}
                min={6}
                max={120}
                step={0.25}
                onChange={(e) =>
                  updateField(
                    'rightDoorDistanceFromBackIn',
                    parseFloat(e.target.value) || 17,
                  )
                }
              />
            </label>
          </div>

          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={room.showRoom}
              onChange={(e) => updateField('showRoom', e.target.checked)}
            />
            Show 3D room walls & ceiling frame
          </label>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={room.showDoorSwing}
              onChange={(e) => updateField('showDoorSwing', e.target.checked)}
            />
            Show right door swing clearance arc
          </label>
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>Spatial Fit Report</h2>
        <div className={styles.card}>
          <div className={styles.metricRow}>
            <span>Wall-to-Wall Gap</span>
            <span className={styles.metricVal}>{fit.widthGapIn}"</span>
          </div>
          <div className={styles.metricRow}>
            <span>Ceiling Clearance</span>
            <span className={styles.metricVal}>{fit.ceilingGapIn}"</span>
          </div>
          <div className={styles.metricRow}>
            <span>Right Door Clearance</span>
            <span className={styles.metricVal}>{fit.doorClearanceIn}"</span>
          </div>
          <div className={styles.metricRow}>
            <span>Room Floor Footprint</span>
            <span className={styles.metricVal}>{fit.floorFootprintPct}%</span>
          </div>

          {fit.issues.length === 0 ? (
            <div className={styles.okBox}>
              Fits cleanly inside room with door swing clearance.
            </div>
          ) : (
            fit.issues.map((issue) => (
              <div key={issue} className={styles.issueBox}>
                {issue}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
