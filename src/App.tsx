import { useCallback, useMemo, useState } from 'react';
import { DEFAULT_FINISH } from './domain/palettes';
import { exportPlanToMarkdown } from './domain/planExporter';
import { createLibraryDeskPlan } from './domain/presets/libraryDesk';
import type {
  FastenerJoint,
  FinishSelection,
  ProjectPlan,
  RoomConfig,
  ViewMode,
} from './domain/types';
import { evaluateRoomFit, validateFasteners } from './domain/validation';
import { AssemblyInspector } from './features/inspector/AssemblyInspector';
import {
  LeftSidebar,
  type SidebarTabId,
} from './features/sidebar/LeftSidebar';
import { TopBar } from './features/topbar/TopBar';
import { BlockViewport } from './scene/BlockViewport';
import styles from './App.module.css';

export function App() {
  const [plan, setPlan] = useState<ProjectPlan>(() => createLibraryDeskPlan());
  const [finish, setFinish] = useState<FinishSelection>(DEFAULT_FINISH);
  const [viewMode, setViewMode] = useState<ViewMode>('solid');
  const [sidebarTab, setSidebarTab] = useState<SidebarTabId>('phases');
  const [activePhase, setActivePhase] = useState<number>(5);
  const [selectedAssemblyId, setSelectedAssemblyId] = useState<string | null>(
    null,
  );
  const [explodeGlobal, setExplodeGlobal] = useState<number>(0);
  const [explodeSelected, setExplodeSelected] = useState<boolean>(false);
  const [isolateSelected, setIsolateSelected] = useState<boolean>(false);
  const [showFasteners, setShowFasteners] = useState<boolean>(true);

  const warnings = useMemo(
    () => validateFasteners(plan.fasteners),
    [plan.fasteners],
  );
  const fit = useMemo(() => evaluateRoomFit(plan), [plan]);

  const handleSelectAssembly = useCallback((id: string | null) => {
    setSelectedAssemblyId(id);
    if (!id) {
      setExplodeSelected(false);
      setIsolateSelected(false);
    }
  }, []);

  const handleChangeRoom = useCallback((nextRoom: RoomConfig) => {
    setPlan((prev) => ({ ...prev, room: nextRoom }));
  }, []);

  const handleUpdateFastener = useCallback(
    (fastenerId: string, patch: Partial<FastenerJoint>) => {
      setPlan((prev) => ({
        ...prev,
        fasteners: prev.fasteners.map((f) =>
          f.id === fastenerId ? { ...f, ...patch } : f,
        ),
      }));
    },
    [],
  );

  const handleImportPlan = useCallback((nextPlan: ProjectPlan) => {
    setPlan(nextPlan);
    setActivePhase(nextPlan.phases.length);
    setSelectedAssemblyId(null);
    setExplodeGlobal(0);
    setExplodeSelected(false);
    setIsolateSelected(false);
  }, []);

  const handleResetDefault = useCallback(() => {
    const fresh = createLibraryDeskPlan();
    handleImportPlan(fresh);
    setFinish(DEFAULT_FINISH);
  }, [handleImportPlan]);

  const handleExportPlan = useCallback(() => {
    const md = exportPlanToMarkdown(plan, finish);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.id}-updated-plan.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [plan, finish]);

  const issueCount =
    fit.issues.length + warnings.filter((w) => w.severity === 'error').length;

  return (
    <div className={styles.appShell}>
      <TopBar
        title={plan.title}
        subtitle={plan.subtitle}
        viewMode={viewMode}
        issueCount={issueCount}
        onChangeViewMode={setViewMode}
        onOpenImport={() => setSidebarTab('import')}
        onExportPlan={handleExportPlan}
      />

      <main className={styles.workspace}>
        <LeftSidebar
          activeTab={sidebarTab}
          onChangeTab={setSidebarTab}
          plan={plan}
          finish={finish}
          fit={fit}
          activePhase={activePhase}
          selectedAssemblyId={selectedAssemblyId}
          onChangePhase={setActivePhase}
          onSelectAssembly={handleSelectAssembly}
          onChangeFinish={setFinish}
          onChangeRoom={handleChangeRoom}
          onImportPlan={handleImportPlan}
          onResetDefault={handleResetDefault}
        />

        <section className={styles.centerStage} aria-label="3D Block Viewport">
          <BlockViewport
            plan={plan}
            finish={finish}
            fit={fit}
            warnings={warnings}
            viewMode={viewMode}
            activePhase={activePhase}
            explodeGlobal={explodeGlobal}
            explodeSelected={explodeSelected}
            showFasteners={showFasteners}
            isolateSelected={isolateSelected}
            selectedAssemblyId={selectedAssemblyId}
            onSelectAssembly={handleSelectAssembly}
          />
        </section>

        <AssemblyInspector
          plan={plan}
          warnings={warnings}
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
          onUpdateFastener={handleUpdateFastener}
        />
      </main>
    </div>
  );
}
