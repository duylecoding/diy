import { Armchair, Layers, Palette, Ruler, ShoppingCart } from 'lucide-react';
import type { WorkspaceProject } from '../../domain/projectStore';
import type {
  FinishSelection,
  FurnitureItem,
  FurnitureKind,
  ProjectPlan,
  RoomConfig,
  RoomFitReport,
} from '../../domain/types';
import { FinishesTab } from './FinishesTab';
import { FurnitureTab } from './FurnitureTab';
import { ImportTab } from './ImportTab';
import { PhasesTab } from './PhasesTab';
import { RoomFitTab } from './RoomFitTab';
import { ShoppingToolsTab } from './ShoppingToolsTab';
import styles from './Sidebar.module.css';

export type SidebarTabId =
  | 'phases'
  | 'shopping'
  | 'finishes'
  | 'room'
  | 'furniture'
  | 'import';

interface LeftSidebarProps {
  activeTab: SidebarTabId;
  onChangeTab: (tab: SidebarTabId) => void;
  currentProject: WorkspaceProject;
  plan: ProjectPlan;
  finish: FinishSelection;
  fit: RoomFitReport;
  furniture: FurnitureItem[];
  activePhase: number;
  selectedAssemblyId: string | null;
  onChangePhase: (phase: number) => void;
  onSelectAssembly: (id: string | null) => void;
  onChangeFinish: (next: FinishSelection) => void;
  onChangeRoom: (next: RoomConfig) => void;
  onAddFurniture: (kind: FurnitureKind) => void;
  onUpdateFurniture: (id: string, patch: Partial<FurnitureItem>) => void;
  onRemoveFurniture: (id: string) => void;
  onToggleShoppingItem: (id: string) => void;
  onToggleToolItem: (id: string) => void;
  onImportProject: (project: WorkspaceProject) => void;
  onResetDefault: () => void;
}

const TABS: { id: SidebarTabId; label: string; icon: typeof Layers }[] = [
  { id: 'phases', label: 'Phases', icon: Layers },
  { id: 'shopping', label: 'Shop', icon: ShoppingCart },
  { id: 'finishes', label: 'Colors', icon: Palette },
  { id: 'room', label: 'Room', icon: Ruler },
  { id: 'furniture', label: 'Furn.', icon: Armchair },
];

export function LeftSidebar(props: LeftSidebarProps) {
  const { activeTab, onChangeTab } = props;
  const isOutdoor = props.plan.room.environment === 'outdoor';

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
            {id === 'room' && isOutdoor ? 'Yard' : label}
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
        {activeTab === 'shopping' && (
          <ShoppingToolsTab
            phases={props.plan.phases}
            shoppingList={props.plan.shoppingList}
            toolsRequired={props.plan.toolsRequired}
            onToggleShoppingItem={props.onToggleShoppingItem}
            onToggleToolItem={props.onToggleToolItem}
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
        {activeTab === 'furniture' && (
          <FurnitureTab
            items={props.furniture}
            onAddFurniture={props.onAddFurniture}
            onUpdateFurniture={props.onUpdateFurniture}
            onRemoveFurniture={props.onRemoveFurniture}
          />
        )}
        {activeTab === 'import' && (
          <ImportTab
            currentProject={props.currentProject}
            onImportProject={props.onImportProject}
            onResetDefault={props.onResetDefault}
          />
        )}
      </div>
    </aside>
  );
}
