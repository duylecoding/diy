import { useCallback, useEffect, useMemo, useState } from 'react';
import { createFurnitureItem } from './domain/furnitureCatalog';
import { exportWorkspaceToMarkdown } from './domain/planExporter';
import {
  createProjectFromTemplate,
  loadSavedWorkspace,
  saveWorkspace,
  type StarterTemplateId,
  type WorkspaceProject,
} from './domain/projectStore';
import type {
  FinishSelection,
  FurnitureItem,
  FurnitureKind,
  RoomConfig,
  ViewMode,
} from './domain/types';
import { evaluateRoomFit, validateFasteners } from './domain/validation';
import type { CustomBlockInput } from './features/inspector/AddModulePanel';
import { AssemblyInspector } from './features/inspector/AssemblyInspector';
import { NewProjectModal } from './features/projects/NewProjectModal';
import { ProjectTabsBar } from './features/projects/ProjectTabsBar';
import {
  LeftSidebar,
  type SidebarTabId,
} from './features/sidebar/LeftSidebar';
import { TopBar } from './features/topbar/TopBar';
import { BlockViewport } from './scene/BlockViewport';
import styles from './App.module.css';

export function App() {
  const initialWorkspace = useMemo(() => loadSavedWorkspace(), []);
  const [projects, setProjects] = useState<WorkspaceProject[]>(
    initialWorkspace.projects,
  );
  const [activeProjectId, setActiveProjectId] = useState<string>(
    initialWorkspace.activeProjectId,
  );
  const [showNewModal, setShowNewModal] = useState<boolean>(false);

  const [viewMode, setViewMode] = useState<ViewMode>('solid');
  const [sidebarTab, setSidebarTab] = useState<SidebarTabId>('phases');
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string | null>(
    null,
  );
  const [explodeGlobal, setExplodeGlobal] = useState<number>(0);
  const [explodeSelected, setExplodeSelected] = useState<boolean>(false);
  const [isolateSelected, setIsolateSelected] = useState<boolean>(false);
  const [showFasteners, setShowFasteners] = useState<boolean>(true);
  const [showDimensions, setShowDimensions] = useState<boolean>(true);

  useEffect(() => {
    saveWorkspace(projects, activeProjectId);
  }, [projects, activeProjectId]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const { plan, finish, furniture, activePhase } = activeProject;

  const updateActiveProject = useCallback(
    (updater: (proj: WorkspaceProject) => WorkspaceProject) => {
      setProjects((prev) =>
        prev.map((p) => (p.id === activeProject.id ? updater(p) : p)),
      );
    },
    [activeProject.id],
  );

  const warnings = useMemo(
    () => validateFasteners(plan.fasteners),
    [plan.fasteners],
  );
  const fit = useMemo(() => evaluateRoomFit(plan), [plan]);

  const resetViewportSelection = useCallback(() => {
    setSelectedAssemblyId(null);
    setExplodeGlobal(0);
    setExplodeSelected(false);
    setIsolateSelected(false);
  }, []);

  const handleSelectProject = useCallback(
    (id: string) => {
      setActiveProjectId(id);
      resetViewportSelection();
    },
    [resetViewportSelection],
  );

  const handleCloseProject = useCallback(
    (id: string) => {
      setProjects((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.filter((p) => p.id !== id);
        if (id === activeProjectId) {
          setActiveProjectId(next[0].id);
          resetViewportSelection();
        }
        return next;
      });
    },
    [activeProjectId, resetViewportSelection],
  );

  const handleCreateTemplate = useCallback(
    (templateId: StarterTemplateId, customTitle: string) => {
      const created = createProjectFromTemplate(templateId, customTitle);
      setProjects((prev) => [...prev, created]);
      setActiveProjectId(created.id);
      setShowNewModal(false);
      resetViewportSelection();
    },
    [resetViewportSelection],
  );

  const handleSelectAssembly = useCallback((id: string | null) => {
    setSelectedAssemblyId(id);
    if (!id) {
      setExplodeSelected(false);
      setIsolateSelected(false);
    }
  }, []);

  const handleChangePhase = useCallback(
    (nextPhase: number) => {
      updateActiveProject((p) => ({ ...p, activePhase: nextPhase }));
    },
    [updateActiveProject],
  );

  const handleChangeFinish = useCallback(
    (nextFinish: FinishSelection) => {
      updateActiveProject((p) => ({ ...p, finish: nextFinish }));
    },
    [updateActiveProject],
  );

  const handleChangeRoom = useCallback(
    (nextRoom: RoomConfig) => {
      updateActiveProject((p) => ({
        ...p,
        plan: { ...p.plan, room: nextRoom },
      }));
    },
    [updateActiveProject],
  );

  const handleAddFurniture = useCallback(
    (kind: FurnitureKind) => {
      updateActiveProject((p) => ({
        ...p,
        furniture: [
          ...p.furniture,
          createFurnitureItem(kind, p.plan.room.widthIn, p.plan.room.depthIn),
        ],
      }));
    },
    [updateActiveProject],
  );

  const handleUpdateFurniture = useCallback(
    (id: string, patch: Partial<FurnitureItem>) => {
      updateActiveProject((p) => ({
        ...p,
        furniture: p.furniture.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      }));
    },
    [updateActiveProject],
  );

  const handleRemoveFurniture = useCallback(
    (id: string) => {
      updateActiveProject((p) => ({
        ...p,
        furniture: p.furniture.filter((item) => item.id !== id),
      }));
    },
    [updateActiveProject],
  );

  const handleToggleShoppingItem = useCallback(
    (itemId: string) => {
      updateActiveProject((p) => ({
        ...p,
        plan: {
          ...p.plan,
          shoppingList: p.plan.shoppingList.map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item,
          ),
        },
      }));
    },
    [updateActiveProject],
  );

  const handleToggleToolItem = useCallback(
    (toolId: string) => {
      updateActiveProject((p) => ({
        ...p,
        plan: {
          ...p.plan,
          toolsRequired: p.plan.toolsRequired.map((tool) =>
            tool.id === toolId ? { ...tool, owned: !tool.owned } : tool,
          ),
        },
      }));
    },
    [updateActiveProject],
  );

  const handleAddCustomBlock = useCallback(
    (input: CustomBlockInput) => {
      const uid = `custom-${Date.now()}`;
      updateActiveProject((p) => {
        const asmId = `asm-${uid}`;
        const nextAsm = {
          id: asmId,
          name: input.name,
          phase: p.activePhase,
          category: 'bookcase' as const,
          description: `Custom block (${input.w}" W × ${input.h}" H × ${input.d}" D)`,
          popOutOffset: [0, 0, 12] as [number, number, number],
        };
        const nextPart = {
          id: `part-${uid}`,
          name: input.name,
          assemblyId: asmId,
          phase: p.activePhase,
          role: input.role,
          materialLabel: 'Custom Block',
          position: [input.x, input.y, input.z] as [number, number, number],
          size: [input.w, input.h, input.d] as [number, number, number],
          explodeOffset: [0, 0, 8] as [number, number, number],
        };
        return {
          ...p,
          plan: {
            ...p.plan,
            assemblies: [...p.plan.assemblies, nextAsm],
            parts: [...p.plan.parts, nextPart],
          },
        };
      });
    },
    [updateActiveProject],
  );

  const handleImportProject = useCallback(
    (imported: WorkspaceProject) => {
      setProjects((prev) => [...prev, imported]);
      setActiveProjectId(imported.id);
      resetViewportSelection();
    },
    [resetViewportSelection],
  );

  const handleResetDefault = useCallback(() => {
    const fresh = createProjectFromTemplate('library-desk');
    setProjects((prev) => [...prev, fresh]);
    setActiveProjectId(fresh.id);
    resetViewportSelection();
  }, [resetViewportSelection]);

  const handleExportPlan = useCallback(() => {
    const md = exportWorkspaceToMarkdown(activeProject);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.id}-updated-plan.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [activeProject, plan.id]);

  const issueCount =
    fit.issues.length + warnings.filter((w) => w.severity === 'error').length;

  return (
    <div className={styles.appShell}>
      <ProjectTabsBar
        projects={projects}
        activeProjectId={activeProject.id}
        onSelectProject={handleSelectProject}
        onCloseProject={handleCloseProject}
        onOpenNewModal={() => setShowNewModal(true)}
      />

      <TopBar
        title={plan.title}
        subtitle={plan.subtitle}
        viewMode={viewMode}
        showDimensions={showDimensions}
        issueCount={issueCount}
        onChangeViewMode={setViewMode}
        onToggleDimensions={() => setShowDimensions((v) => !v)}
        onOpenImport={() => setSidebarTab('import')}
        onExportPlan={handleExportPlan}
      />

      <main className={styles.workspace}>
        <LeftSidebar
          activeTab={sidebarTab}
          onChangeTab={setSidebarTab}
          currentProject={activeProject}
          plan={plan}
          finish={finish}
          fit={fit}
          furniture={furniture}
          activePhase={activePhase}
          selectedAssemblyId={selectedAssemblyId}
          onChangePhase={handleChangePhase}
          onSelectAssembly={handleSelectAssembly}
          onChangeFinish={handleChangeFinish}
          onChangeRoom={handleChangeRoom}
          onAddFurniture={handleAddFurniture}
          onUpdateFurniture={handleUpdateFurniture}
          onRemoveFurniture={handleRemoveFurniture}
          onToggleShoppingItem={handleToggleShoppingItem}
          onToggleToolItem={handleToggleToolItem}
          onImportProject={handleImportProject}
          onResetDefault={handleResetDefault}
        />

        <section className={styles.centerStage} aria-label="3D Block Viewport">
          <BlockViewport
            plan={plan}
            finish={finish}
            fit={fit}
            warnings={warnings}
            furniture={furniture}
            viewMode={viewMode}
            showDimensions={showDimensions}
            activePhase={activePhase}
            explodeGlobal={explodeGlobal}
            explodeSelected={explodeSelected}
            showFasteners={showFasteners}
            isolateSelected={isolateSelected}
            selectedAssemblyId={selectedAssemblyId}
            onSelectAssembly={handleSelectAssembly}
            onUpdateFurniture={handleUpdateFurniture}
            onRemoveFurniture={handleRemoveFurniture}
          />
        </section>

        <AssemblyInspector
          plan={plan}
          activePhase={activePhase}
          selectedAssemblyId={selectedAssemblyId}
          explodeGlobal={explodeGlobal}
          explodeSelected={explodeSelected}
          isolateSelected={isolateSelected}
          showFasteners={showFasteners}
          onChangeExplodeGlobal={setExplodeGlobal}
          onToggleExplodeSelected={() => setExplodeSelected((v) => !v)}
          onToggleIsolateSelected={() => setIsolateSelected((v) => !v)}
          onToggleFasteners={() => setShowFasteners((v) => !v)}
          onClearSelection={() => handleSelectAssembly(null)}
          onAddCustomBlock={handleAddCustomBlock}
        />
      </main>

      {showNewModal && (
        <NewProjectModal
          onCreateTemplate={handleCreateTemplate}
          onImportProject={handleImportProject}
          onClose={() => setShowNewModal(false)}
        />
      )}
    </div>
  );
}
