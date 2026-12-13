import { FileUp, Layers, Palette, Ruler } from 'lucide-react';
import type {
  FinishSelection,
  ProjectPlan,
  RoomConfig,
  RoomFitReport,
} from '../../domain/types';
import { FinishesTab } from './FinishesTab';
import { ImportTab } from './ImportTab';
import { PhasesTab } from './PhasesTab';
import { RoomFitTab } from './RoomFitTab';
import styles from './Sidebar.module.css';

export type SidebarTabId = 'phases' | 'finishes' | 'room' | 'import';

interface LeftSidebarProps {
  activeTab: SidebarTabId;
  onChangeTab: (tab: SidebarTabId) => void;
  plan: ProjectPlan;
  finish: FinishSelection;
  fit: RoomFitReport;
  activePhase: number;
  selectedAssemblyId: string | null;
  onChangePhase: (phase: number) => void;
  onSelectAssembly: (id: string | null) => void;
  onChangeFinish: (next: FinishSelection) => void;
  onChangeRoom: (next: RoomConfig) => void;
  onImportPlan: (plan: ProjectPlan) => void;
  onResetDefault: () => void;
}

const TABS: { id: SidebarTabId; label: string; icon: typeof Layers }[] = [
  { id: 'phases', label: 'Phases', icon: Layers },
  { id: 'finishes', label: 'Colors', icon: Palette },
  { id: 'room', label: 'Room Fit', icon: Ruler },
  { id: 'import', label: 'Import', icon: FileUp },
];

export function LeftSidebar(props: LeftSidebarProps) {
  const { activeTab, onChangeTab } = props;

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.tabBar} aria-label="Planner sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`${styles.tabBtn} ${
              activeTab === id ? styles.tabBtnActive : ''
            }`}
            onClick={() => onChangeTab(id)}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </nav>

      <div className={styles.body}>
        {activeTab === 'phases' && (
          <PhasesTab
            phases={props.plan.phases}
            assemblies={props.plan.assemblies}
            activePhase={props.activePhase}
            selectedAssemblyId={props.selectedAssemblyId}
            onChangePhase={props.onChangePhase}
            onSelectAssembly={props.onSelectAssembly}
          />
        )}
        {activeTab === 'finishes' && (
          <FinishesTab
            finish={props.finish}
            onChangeFinish={props.onChangeFinish}
          />
        )}
        {activeTab === 'room' && (
          <RoomFitTab
            room={props.plan.room}
            fit={props.fit}
            onChangeRoom={props.onChangeRoom}
          />
        )}
        {activeTab === 'import' && (
          <ImportTab
            onImportPlan={props.onImportPlan}
            onResetDefault={props.onResetDefault}
          />
        )}
      </div>
    </aside>
  );
}
