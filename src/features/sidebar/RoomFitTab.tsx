import { useState } from 'react';
import { StepperInput } from '../../components/StepperInput';
import type {
  FloorStyle,
  RoomConfig,
  RoomFitReport,
  WallSide,
  WallStyle,
} from '../../domain/types';
import { formatFeetInches } from '../../domain/validation';
import styles from './Sidebar.module.css';

interface RoomFitTabProps {
  room: RoomConfig;
  fit: RoomFitReport;
  onChangeRoom: (next: RoomConfig) => void;
}

const WALL_SIDES: { id: WallSide; label: string }[] = [
  { id: 'back', label: 'Back' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'front', label: 'Front' },
];

const WALL_STYLES: { id: WallStyle; label: string; defaultHex: string }[] = [
  { id: 'drywall', label: 'Drywall', defaultHex: '#e8e2d6' },
  { id: 'wood-slats', label: 'Wood Slats', defaultHex: '#a97447' },
  { id: 'board-batten', label: 'Board & Batten', defaultHex: '#d9d7d0' },
  { id: 'transparent', label: 'Glass / Open', defaultHex: '#cbd5e1' },
];

const FLOOR_STYLES: { id: FloorStyle; label: string; defaultHex: string }[] = [
  { id: 'carpet', label: 'Carpet', defaultHex: '#cbbca8' },
  { id: 'oak', label: 'Oak Wood', defaultHex: '#b88c5a' },
  { id: 'walnut', label: 'Walnut', defaultHex: '#6e4a30' },
  { id: 'grid', label: 'Dark Grid', defaultHex: '#262f3d' },
];

const OUTDOOR_GROUND_STYLES: {
  id: FloorStyle;
  label: string;
  defaultHex: string;
}[] = [
  { id: 'turf', label: 'TifTuf Turf', defaultHex: '#467a26' },
  { id: 'concrete', label: 'Concrete', defaultHex: '#d5d2ca' },
  { id: 'grid', label: 'Dark Grid', defaultHex: '#262f3d' },
];

export function RoomFitTab({ room, fit, onChangeRoom }: RoomFitTabProps) {
  const [selectedWall, setSelectedWall] = useState<WallSide>('back');
  const activeWall = room.walls[selectedWall];
  const isOutdoor = room.environment === 'outdoor';

  const updateField = (key: keyof RoomConfig, value: number | boolean | string) => {
    onChangeRoom({ ...room, [key]: value });
  };

  if (isOutdoor) {
    return (
      <>
        <div>
          <h2 className={styles.sectionTitle}>Yard Ground / Turf</h2>
          <div className={styles.card}>
            <div className={styles.swatchGrid}>
              {OUTDOOR_GROUND_STYLES.map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  className={`${styles.presetBtn} ${
                    room.floorStyle === fl.id ? styles.phasePillActive : ''
                  }`}
                  onClick={() =>
                    onChangeRoom({
                      ...room,
                      floorStyle: fl.id,
                      floorColorHex: fl.defaultHex,
                    })
                  }
                >
                  {fl.label}
                </button>
              ))}
            </div>

            <div className={styles.customColorRow}>
              <label className={styles.customColorLabel}>
                <input
                  type="color"
                  aria-label="Custom turf or ground color"
                  className={styles.colorPicker}
                  value={room.floorColorHex}
                  onChange={(e) => updateField('floorColorHex', e.target.value)}
                />
                <span>Ground / Turf Color</span>
              </label>
              <span className={styles.swatchCode}>
                {room.floorColorHex.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h2 className={styles.sectionTitle}>Backyard Lot Dimensions</h2>
          <div className={styles.card}>
            <div className={styles.presetRow}>
              <button
                type="button"
                className={styles.presetBtn}
                onClick={() =>
                  onChangeRoom({
                    ...room,
                    widthIn: 960,
                    depthIn: 768,
                  })
                }
              >
                80' × 64'
              </button>
              <button
                type="button"
                className={styles.presetBtn}
                onClick={() =>
                  onChangeRoom({
                    ...room,
                    widthIn: 1080,
                    depthIn: 840,
                  })
                }
              >
                90' × 70'
              </button>
            </div>

            <div className={styles.fieldGrid}>
              <StepperInput
                label={`Lot Width (${formatFeetInches(room.widthIn)})`}
                ariaLabel="Lot width"
                value={room.widthIn}
                min={240}
                max={1440}
                step={12}
                suffix='"'
                onChange={(val) => updateField('widthIn', val)}
              />
              <StepperInput
                label={`Lot Depth (${formatFeetInches(room.depthIn)})`}
                ariaLabel="Lot depth"
                value={room.depthIn}
                min={240}
                max={1440}
                step={12}
                suffix='"'
                onChange={(val) => updateField('depthIn', val)}
              />
            </div>
          </div>
        </div>

        <div>
          <h2 className={styles.sectionTitle}>Lot Fit Report</h2>
          <div className={styles.card}>
            <div className={styles.metricRow}>
              <span>Lot Width Margin</span>
              <span className={styles.metricVal}>
                {formatFeetInches(fit.widthGapIn)}
              </span>
            </div>
            <div className={styles.metricRow}>
              <span>Structure Footprint</span>
              <span className={styles.metricVal}>{fit.floorFootprintPct}%</span>
            </div>
            {fit.issues.length === 0 ? (
              <div className={styles.okBox}>
                Pool, house &amp; landscape fit cleanly inside lot boundaries.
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

  const updateWallStyle = (style: WallStyle, defaultHex: string) => {
    const nextColor =
      style === 'wood-slats' && activeWall.style !== 'wood-slats'
        ? defaultHex
        : style === 'drywall' && activeWall.style === 'wood-slats'
          ? defaultHex
          : activeWall.colorHex;
    onChangeRoom({
      ...room,
      walls: {
        ...room.walls,
        [selectedWall]: { style, colorHex: nextColor },
      },
    });
  };

  const updateWallColor = (colorHex: string) => {
    onChangeRoom({
      ...room,
      walls: {
        ...room.walls,
        [selectedWall]: { ...activeWall, colorHex },
      },
    });
  };

  const applyToAllWalls = () => {
    onChangeRoom({
      ...room,
      walls: {
        back: { ...activeWall },
        left: { ...activeWall },
        right: { ...activeWall },
        front: { ...activeWall },
      },
    });
  };

  return (
    <>
      <div>
        <h2 className={styles.sectionTitle}>Wall Finishes</h2>
        <div className={styles.card}>
          <div className={styles.phaseRow}>
            {WALL_SIDES.map((w) => (
              <button
                key={w.id}
                type="button"
                className={`${styles.phasePill} ${
                  selectedWall === w.id ? styles.phasePillActive : ''
                }`}
                onClick={() => setSelectedWall(w.id)}
              >
                {w.label}
              </button>
            ))}
          </div>

          <div className={styles.swatchGrid}>
            {WALL_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                className={`${styles.presetBtn} ${
                  activeWall.style === st.id ? styles.phasePillActive : ''
                }`}
                onClick={() => updateWallStyle(st.id, st.defaultHex)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className={styles.customColorRow}>
            <label className={styles.customColorLabel}>
              <input
                type="color"
                aria-label={`Wall color for ${selectedWall} wall`}
                className={styles.colorPicker}
                value={activeWall.colorHex}
                onChange={(e) => updateWallColor(e.target.value)}
              />
              <span>
                {selectedWall[0].toUpperCase() + selectedWall.slice(1)} Wall Color
              </span>
            </label>
            <span className={styles.swatchCode}>
              {activeWall.colorHex.toUpperCase()}
            </span>
          </div>

          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={applyToAllWalls}
          >
            Apply Style &amp; Color to All Walls
          </button>
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>Floor &amp; Openings</h2>
        <div className={styles.card}>
          <div className={styles.swatchGrid}>
            {FLOOR_STYLES.map((fl) => (
              <button
                key={fl.id}
                type="button"
                className={`${styles.presetBtn} ${
                  room.floorStyle === fl.id ? styles.phasePillActive : ''
                }`}
                onClick={() =>
                  onChangeRoom({
                    ...room,
                    floorStyle: fl.id,
                    floorColorHex: fl.defaultHex,
                  })
                }
              >
                {fl.label}
              </button>
            ))}
          </div>

          <div className={styles.customColorRow}>
            <label className={styles.customColorLabel}>
              <input
                type="color"
                aria-label="Custom floor color"
                className={styles.colorPicker}
                value={room.floorColorHex}
                onChange={(e) => updateField('floorColorHex', e.target.value)}
              />
              <span>Floor Color</span>
            </label>
            <span className={styles.swatchCode}>
              {room.floorColorHex.toUpperCase()}
            </span>
          </div>

          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={room.frontWindow.enabled}
              onChange={(e) =>
                onChangeRoom({
                  ...room,
                  frontWindow: {
                    ...room.frontWindow,
                    enabled: e.target.checked,
                  },
                })
              }
            />
            Show Front Wall Window &amp; Sky View
          </label>

          {room.frontWindow.enabled && (
            <label className={styles.field}>
              <span className={styles.label}>
                Window Roller Shade ({Math.round(room.frontWindow.shadeClosed * 100)}% closed)
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={room.frontWindow.shadeClosed}
                onChange={(e) =>
                  onChangeRoom({
                    ...room,
                    frontWindow: {
                      ...room.frontWindow,
                      shadeClosed: parseFloat(e.target.value),
                    },
                  })
                }
              />
            </label>
          )}

          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={room.rightDoorDouble}
              onChange={(e) => updateField('rightDoorDouble', e.target.checked)}
            />
            Double White French Entry Doors
          </label>
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>Room Dimensions</h2>
        <div className={styles.card}>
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
              My Office
            </button>
            <button
              type="button"
              className={styles.presetBtn}
              onClick={() =>
                onChangeRoom({
                  ...room,
                  widthIn: 156,
                  depthIn: 180,
                  heightIn: 144,
                  rightDoorDistanceFromBackIn: 20,
                })
              }
            >
              13' × 15'
            </button>
            <button
              type="button"
              className={styles.presetBtn}
              onClick={() =>
                onChangeRoom({
                  ...room,
                  widthIn: 120,
                  depthIn: 144,
                  heightIn: 108,
                  rightDoorDistanceFromBackIn: 14.5,
                })
              }
            >
              10' × 12'
            </button>
          </div>

          <div className={styles.fieldGrid}>
            <StepperInput
              label={`Width (${formatFeetInches(room.widthIn)})`}
              ariaLabel="Room width"
              value={room.widthIn}
              min={48}
              max={360}
              step={1}
              suffix='"'
              onChange={(val) => updateField('widthIn', val)}
            />
            <StepperInput
              label={`Depth (${formatFeetInches(room.depthIn)})`}
              ariaLabel="Room depth"
              value={room.depthIn}
              min={60}
              max={360}
              step={1}
              suffix='"'
              onChange={(val) => updateField('depthIn', val)}
            />
            <StepperInput
              label={`Ceiling (${formatFeetInches(room.heightIn)})`}
              ariaLabel="Ceiling height"
              value={room.heightIn}
              min={72}
              max={200}
              step={1}
              suffix='"'
              onChange={(val) => updateField('heightIn', val)}
            />
            <StepperInput
              label="Door Offset"
              ariaLabel="Right door offset"
              value={room.rightDoorDistanceFromBackIn}
              min={6}
              max={120}
              step={0.5}
              suffix='"'
              onChange={(val) => updateField('rightDoorDistanceFromBackIn', val)}
            />
          </div>

          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={room.showRoom}
              onChange={(e) => updateField('showRoom', e.target.checked)}
            />
            Show 3D room walls &amp; ceiling
          </label>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={room.showDoorSwing}
              onChange={(e) => updateField('showDoorSwing', e.target.checked)}
            />
            Show door swing clearance arc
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
