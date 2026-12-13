import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type {
  CameraPreset,
  FastenerWarning,
  FinishSelection,
  ProjectPlan,
  RoomFitReport,
  ViewMode,
} from '../domain/types';
import {
  buildFastenerMarkers,
  buildPartMesh,
  type AnimatedFastenerHandle,
  type AnimatedPartHandle,
} from './blockBuilder';
import { buildRoomGroup, INCH_SCALE } from './roomBuilder';
import styles from './BlockViewport.module.css';

export interface BlockViewportProps {
  plan: ProjectPlan;
  finish: FinishSelection;
  fit: RoomFitReport;
  warnings: FastenerWarning[];
  viewMode: ViewMode;
  activePhase: number;
  explodeGlobal: number;
  explodeSelected: boolean;
  showFasteners: boolean;
  isolateSelected: boolean;
  selectedAssemblyId: string | null;
  onSelectAssembly: (assemblyId: string | null) => void;
}

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: '3D Iso' },
  { id: 'front', label: 'Front' },
  { id: 'desk', label: 'Desk' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Floor Plan' },
];

export function BlockViewport(props: BlockViewportProps) {
  const {
    plan,
    finish,
    fit,
    warnings,
    viewMode,
    activePhase,
    explodeGlobal,
    explodeSelected,
    showFasteners,
    isolateSelected,
    selectedAssemblyId,
    onSelectAssembly,
  } = props;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);
  const roomGroupRef = useRef<THREE.Group | null>(null);
  const partHandlesRef = useRef<AnimatedPartHandle[]>([]);
  const fastenerHandlesRef = useRef<AnimatedFastenerHandle[]>([]);
  const hoveredAssemblyRef = useRef<string | null>(null);

  // Latest animation params stored in ref for 60fps loop
  const animStateRef = useRef({
    plan,
    selectedAssemblyId,
    explodeGlobal,
    explodeSelected,
  });
  animStateRef.current = {
    plan,
    selectedAssemblyId,
    explodeGlobal,
    explodeSelected,
  };

  // Initialize Three.js renderer, scene, lights, controls once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(5.4, 5.2, 10.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 3.2, 0.5);
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controlsRef.current = controls;

    // Warm studio lighting for crisp blocky depth
    const ambient = new THREE.AmbientLight(0xf1f5f9, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
    keyLight.position.set(6, 12, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.42);
    fillLight.position.set(-8, 6, 4);
    scene.add(fillLight);

    const contentGroup = new THREE.Group();
    scene.add(contentGroup);
    contentGroupRef.current = contentGroup;

    // Pointer interaction for hover & click-to-pop-out
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHit = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const meshes = partHandlesRef.current.map((h) => h.mesh);
      return raycaster.intersectObjects(meshes, false)[0] ?? null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHit(e);
      if (hit) {
        const { partId, assemblyId } = hit.object.userData as {
          partId: string;
          assemblyId: string;
        };
        hoveredAssemblyRef.current = assemblyId;
        renderer.domElement.style.cursor = 'pointer';
        const part = animStateRef.current.plan.parts.find(
          (p) => p.id === partId,
        );
        if (part) {
          setHoveredInfo(
            `${part.name} · ${part.size[0]}" × ${part.size[1]}" × ${part.size[2]}"`,
          );
        }
      } else {
        hoveredAssemblyRef.current = null;
        renderer.domElement.style.cursor = 'grab';
        setHoveredInfo(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      if (dx > 5 || dy > 5) return; // ignore orbit drag
      const hit = getHit(e);
      if (hit) {
        const { assemblyId } = hit.object.userData as { assemblyId: string };
        onSelectAssembly(
          animStateRef.current.selectedAssemblyId === assemblyId
            ? null
            : assemblyId,
        );
      } else {
        onSelectAssembly(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = mount.clientWidth || 800;
      const h = mount.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(mount);

    // 60fps animation loop for smooth pop-out & explode interpolation
    let rafId = 0;
    const targetVec = new THREE.Vector3();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const state = animStateRef.current;

      for (const handle of partHandlesRef.current) {
        const isSel = handle.part.assemblyId === state.selectedAssemblyId;
        const asm = state.plan.assemblies.find(
          (a) => a.id === handle.part.assemblyId,
        );
        const pop = isSel && asm ? asm.popOutOffset : [0, 0, 0];
        const explodeFactor = Math.max(
          state.explodeGlobal,
          isSel && state.explodeSelected ? 1 : 0,
        );

        targetVec.set(
          handle.baseCenter.x +
            (pop[0] + handle.part.explodeOffset[0] * explodeFactor) * INCH_SCALE,
          handle.baseCenter.y +
            (pop[1] + handle.part.explodeOffset[1] * explodeFactor) * INCH_SCALE,
          handle.baseCenter.z +
            (pop[2] + handle.part.explodeOffset[2] * explodeFactor) * INCH_SCALE,
        );
        handle.group.position.lerp(targetVec, 0.14);
      }

      for (const fHandle of fastenerHandlesRef.current) {
        const isSel = fHandle.joint.assemblyId === state.selectedAssemblyId;
        const asm = state.plan.assemblies.find(
          (a) => a.id === fHandle.joint.assemblyId,
        );
        const pop = isSel && asm ? asm.popOutOffset : [0, 0, 0];
        const explodeFactor = Math.max(
          state.explodeGlobal,
          isSel && state.explodeSelected ? 1 : 0,
        );
        const pullBack = explodeFactor * 4;

        targetVec.set(
          fHandle.basePos.x +
            (pop[0] - fHandle.joint.direction[0] * pullBack) * INCH_SCALE,
          fHandle.basePos.y +
            (pop[1] - fHandle.joint.direction[1] * pullBack) * INCH_SCALE,
          fHandle.basePos.z +
            (pop[2] - fHandle.joint.direction[2] * pullBack) * INCH_SCALE,
        );
        fHandle.group.position.lerp(targetVec, 0.14);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [onSelectAssembly]);

  // Rebuild parts & fasteners when plan, phase, finish, mode, or selection changes
  useEffect(() => {
    const contentGroup = contentGroupRef.current;
    if (!contentGroup) return;

    while (contentGroup.children.length > 0) {
      contentGroup.remove(contentGroup.children[0]);
    }

    const visibleParts = plan.parts.filter((p) => {
      if (p.phase > activePhase) return false;
      if (isolateSelected && selectedAssemblyId) {
        return p.assemblyId === selectedAssemblyId;
      }
      return true;
    });

    const newPartHandles: AnimatedPartHandle[] = [];
    for (const part of visibleParts) {
      const handle = buildPartMesh(
        part,
        plan.widthIn,
        finish,
        viewMode,
        part.assemblyId === selectedAssemblyId,
        part.assemblyId === hoveredAssemblyRef.current,
      );
      contentGroup.add(handle.group);
      newPartHandles.push(handle);
    }
    partHandlesRef.current = newPartHandles;

    const newFastenerHandles: AnimatedFastenerHandle[] = [];
    if (showFasteners) {
      const visibleFasteners = plan.fasteners.filter((f) => {
        if (f.phase > activePhase) return false;
        if (isolateSelected && selectedAssemblyId) {
          return f.assemblyId === selectedAssemblyId;
        }
        return true;
      });
      for (const joint of visibleFasteners) {
        const markers = buildFastenerMarkers(
          joint,
          plan.widthIn,
          warnings,
          joint.assemblyId === selectedAssemblyId,
        );
        markers.forEach((m) => {
          contentGroup.add(m.group);
          newFastenerHandles.push(m);
        });
      }
    }
    fastenerHandlesRef.current = newFastenerHandles;
  }, [
    plan,
    finish,
    viewMode,
    activePhase,
    showFasteners,
    isolateSelected,
    selectedAssemblyId,
    warnings,
  ]);

  // Rebuild room envelope when room config or fit changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (roomGroupRef.current) {
      scene.remove(roomGroupRef.current);
    }
    const roomGroup = buildRoomGroup(plan.room, plan.widthIn, fit);
    scene.add(roomGroup);
    roomGroupRef.current = roomGroup;
  }, [plan.room, plan.widthIn, fit]);

  // Apply camera presets
  const applyCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const midY = (plan.heightIn * INCH_SCALE) / 2;
    switch (preset) {
      case 'iso':
        cam.position.set(5.4, midY + 1.6, 10.8);
        ctrl.target.set(0, midY - 0.3, 0.5);
        break;
      case 'front':
        cam.position.set(0, midY, 12.2);
        ctrl.target.set(0, midY, 0.4);
        break;
      case 'desk':
        cam.position.set(2.2, 2.7, 4.6);
        ctrl.target.set(0, 1.8, 0.6);
        break;
      case 'side':
        cam.position.set(10.5, midY, 2.2);
        ctrl.target.set(0, midY, 0.8);
        break;
      case 'top':
        cam.position.set(0, 15.5, 4.5);
        ctrl.target.set(0, 0, 3.8);
        break;
    }
    ctrl.update();
  };

  return (
    <div className={styles.viewportShell}>
      <div className={styles.cameraBar} role="toolbar" aria-label="Camera views">
        {CAMERA_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`${styles.cameraBtn} ${
              cameraPreset === p.id ? styles.cameraBtnActive : ''
            }`}
            onClick={() => applyCameraPreset(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div ref={mountRef} className={styles.canvasMount} />

      <div className={styles.hintBadge}>
        Click any section to pop out · Drag to orbit · Scroll to zoom
      </div>

      {hoveredInfo && <div className={styles.hoverTooltip}>{hoveredInfo}</div>}
    </div>
  );
}
