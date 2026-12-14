import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Hand,
  LocateFixed,
  MousePointer2,
  Move,
  RotateCcw,
  RotateCw,
  Ruler,
  Trash2,
  X,
} from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type {
  CameraPreset,
  FastenerWarning,
  FinishSelection,
  FurnitureItem,
  ProjectPlan,
  RoomFitReport,
  ViewMode,
} from '../domain/types';
import { formatFeetInches } from '../domain/validation';
import {
  buildFastenerMarkers,
  buildPartMesh,
  type AnimatedFastenerHandle,
  type AnimatedPartHandle,
} from './blockBuilder';
import {
  buildProjectDimensionsGroup,
  buildRulerMeasurementGroup,
} from './dimensionBuilder';
import { buildFurnitureGroup } from './furnitureBuilder';
import {
  applyFurnitureDrag,
  beginFurnitureDrag,
  beginRulerDrag,
  collectSolidMeshes,
  computeDistanceInches,
  endRulerDrag,
  updateRulerDrag,
  type FurnitureDragSession,
  type RulerDragState,
  type ViewportTool,
} from './interactionMath';
import { buildRoomGroup, INCH_SCALE } from './roomBuilder';
import styles from './BlockViewport.module.css';

export interface BlockViewportProps {
  plan: ProjectPlan;
  finish: FinishSelection;
  fit: RoomFitReport;
  warnings: FastenerWarning[];
  furniture: FurnitureItem[];
  viewMode: ViewMode;
  showDimensions: boolean;
  activePhase: number;
  explodeGlobal: number;
  explodeSelected: boolean;
  showFasteners: boolean;
  isolateSelected: boolean;
  selectedAssemblyId: string | null;
  onSelectAssembly: (assemblyId: string | null) => void;
  onUpdateFurniture: (id: string, patch: Partial<FurnitureItem>) => void;
  onRemoveFurniture: (id: string) => void;
}

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: 'Iso' },
  { id: 'inside', label: 'Inside' },
  { id: 'front', label: 'Front' },
  { id: 'top', label: 'Top' },
];

const TOOL_BUTTONS: { id: ViewportTool; label: string; icon: typeof Hand }[] = [
  { id: 'orbit', label: 'Orbit', icon: MousePointer2 },
  { id: 'pan', label: 'Hand', icon: Hand },
  { id: 'move', label: 'Move', icon: Move },
  { id: 'ruler', label: 'Ruler', icon: Ruler },
];

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export function BlockViewport(props: BlockViewportProps) {
  const {
    plan,
    finish,
    fit,
    warnings,
    furniture,
    viewMode,
    showDimensions,
    activePhase,
    explodeGlobal,
    explodeSelected,
    showFasteners,
    isolateSelected,
    selectedAssemblyId,
    onSelectAssembly,
    onUpdateFurniture,
    onRemoveFurniture,
  } = props;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [activeTool, setActiveTool] = useState<ViewportTool>('orbit');
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(
    null,
  );
  const [rulerState, setRulerState] = useState<RulerDragState>({
    start: null,
    end: null,
    isDragging: false,
  });
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);
  const roomGroupRef = useRef<THREE.Group | null>(null);
  const dimGroupRef = useRef<THREE.Group | null>(null);
  const rulerGroupRef = useRef<THREE.Group | null>(null);
  const furnitureGroupRef = useRef<THREE.Group | null>(null);
  const rulerCursorDotRef = useRef<THREE.Mesh | null>(null);

  const partHandlesRef = useRef<AnimatedPartHandle[]>([]);
  const fastenerHandlesRef = useRef<AnimatedFastenerHandle[]>([]);
  const hoveredAssemblyRef = useRef<string | null>(null);
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const dragSessionRef = useRef<FurnitureDragSession | null>(null);
  const rulerRef = useRef<RulerDragState>(rulerState);
  rulerRef.current = rulerState;

  const animStateRef = useRef({
    plan,
    furniture,
    selectedAssemblyId,
    explodeGlobal,
    explodeSelected,
    activeTool,
    cameraPreset,
    onUpdateFurniture,
  });
  animStateRef.current = {
    plan,
    furniture,
    selectedAssemblyId,
    explodeGlobal,
    explodeSelected,
    activeTool,
    cameraPreset,
    onUpdateFurniture,
  };

  // Sync OrbitControls mouse button mapping & enabled state when tool changes
  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    if (activeTool === 'ruler') {
      ctrl.enabled = false;
    } else if (activeTool === 'pan') {
      ctrl.enabled = true;
      ctrl.mouseButtons = {
        LEFT: THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.ROTATE,
      };
    } else {
      ctrl.enabled = true;
      ctrl.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
    }
  }, [activeTool]);

  const applyCameraPreset = useCallback(
    (preset: CameraPreset) => {
      setCameraPreset(preset);
      const cam = cameraRef.current;
      const ctrl = controlsRef.current;
      if (!cam || !ctrl) return;

      const isOutdoor = plan.room.environment === 'outdoor';
      const spanIn = Math.max(plan.widthIn, plan.room.widthIn, plan.room.depthIn);
      const spanU = spanIn * INCH_SCALE;
      const midY = (plan.heightIn * INCH_SCALE) / 2;

      ctrl.minDistance = preset === 'inside' ? 0.15 : isOutdoor ? 4.0 : 2.0;
      ctrl.maxDistance = isOutdoor ? Math.max(45, spanU * 2.4) : 26.0;
      ctrl.maxPolarAngle =
        preset === 'inside' ? Math.PI - 0.15 : Math.PI / 2 - 0.02;

      if (isOutdoor) {
        const yardMidZ = (plan.room.depthIn * INCH_SCALE) * 0.45;
        switch (preset) {
          case 'iso':
            // Matches the backyard render perspective: elevated from the lawn looking back at pool + house
            cam.fov = 42;
            cam.updateProjectionMatrix();
            cam.position.set(-spanU * 0.12, spanU * 0.34, spanU * 1.18);
            ctrl.target.set(0, 2.2, yardMidZ * 0.85);
            break;
          case 'inside': {
            // Eye-level standing on the pool deck looking across pool toward waterfall/house
            const eyeY = 66 * INCH_SCALE;
            cam.fov = 56;
            cam.updateProjectionMatrix();
            cam.position.set(spanU * 0.2, eyeY, yardMidZ * 1.45);
            ctrl.target.set(0, eyeY * 0.9, yardMidZ * 0.45);
            break;
          }
          case 'front':
            cam.fov = 40;
            cam.updateProjectionMatrix();
            cam.position.set(0, spanU * 0.22, spanU * 1.32);
            ctrl.target.set(0, 2.5, yardMidZ * 0.8);
            break;
          case 'top':
            cam.fov = 42;
            cam.updateProjectionMatrix();
            cam.position.set(0, spanU * 1.35, yardMidZ + 2);
            ctrl.target.set(0, 0, yardMidZ);
            break;
          default:
            cam.fov = 42;
            cam.updateProjectionMatrix();
            cam.position.set(spanU * 0.9, spanU * 0.3, yardMidZ);
            ctrl.target.set(0, 2.0, yardMidZ);
            break;
        }
        ctrl.update();
        return;
      }

      switch (preset) {
        case 'iso':
          cam.fov = 40;
          cam.updateProjectionMatrix();
          cam.position.set(5.4, midY + 1.6, 10.8);
          ctrl.target.set(0, midY - 0.3, 0.6);
          break;
        case 'inside': {
          const eyeY = 64 * INCH_SCALE;
          const standZ =
            Math.min(
              plan.room.depthIn - 18,
              Math.max(66, plan.room.depthIn * 0.62),
            ) * INCH_SCALE;
          cam.fov = 58;
          cam.updateProjectionMatrix();
          cam.position.set(0, eyeY, standZ);
          ctrl.target.set(0, eyeY - 0.05, standZ - 0.35);
          break;
        }
        case 'front':
          cam.fov = 40;
          cam.updateProjectionMatrix();
          cam.position.set(0, midY, 12.2);
          ctrl.target.set(0, midY, 0.4);
          break;
        case 'desk':
          cam.fov = 40;
          cam.updateProjectionMatrix();
          cam.position.set(2.2, 2.7, 4.6);
          ctrl.target.set(0, 1.8, 0.6);
          break;
        case 'side':
          cam.fov = 40;
          cam.updateProjectionMatrix();
          cam.position.set(10.5, midY, 2.2);
          ctrl.target.set(0, midY, 0.8);
          break;
        case 'top':
          cam.fov = 40;
          cam.updateProjectionMatrix();
          cam.position.set(0, 16.5, 4.8);
          ctrl.target.set(0, 0, 3.8);
          break;
      }
      ctrl.update();
    },
    [plan.heightIn, plan.widthIn, plan.room.depthIn, plan.room.widthIn, plan.room.environment],
  );

  const focusSelectedAssembly = useCallback(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl || !selectedAssemblyId) return;

    const parts = plan.parts.filter((p) => p.assemblyId === selectedAssemblyId);
    if (parts.length === 0) return;

    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    for (const p of parts) {
      minX = Math.min(minX, p.position[0]);
      minY = Math.min(minY, p.position[1]);
      minZ = Math.min(minZ, p.position[2]);
      maxX = Math.max(maxX, p.position[0] + p.size[0]);
      maxY = Math.max(maxY, p.position[1] + p.size[1]);
      maxZ = Math.max(maxZ, p.position[2] + p.size[2]);
    }
    const asm = plan.assemblies.find((a) => a.id === selectedAssemblyId);
    const pop = asm?.popOutOffset ?? [0, 0, 0];

    const tx = ((minX + maxX) / 2 + pop[0] - plan.widthIn / 2) * INCH_SCALE;
    const ty = ((minY + maxY) / 2 + pop[1]) * INCH_SCALE;
    const tz = ((minZ + maxZ) / 2 + pop[2]) * INCH_SCALE;

    ctrl.target.set(tx, ty, tz);
    cam.position.set(tx + 2.6, ty + 1.4, tz + 5.2);
    ctrl.update();
  }, [plan, selectedAssemblyId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (key === 'r') {
        applyCameraPreset('iso');
      } else if (e.key === 'Escape') {
        setActiveTool('orbit');
        setRulerState({ start: null, end: null, isDragging: false });
      } else if (
        ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(
          key,
        )
      ) {
        pressedKeysRef.current.add(key);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [applyCameraPreset]);

  // Initialize Three.js renderer, scene, lights, controls once
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 400);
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
    controls.screenSpacePanning = true;
    controls.minDistance = 2.0;
    controls.maxDistance = 26.0;
    controls.target.set(0, 3.2, 0.6);
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xf1f5f9, 0.72));
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
    keyLight.position.set(6, 12, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.42);
    fillLight.position.set(-8, 6, 4);
    scene.add(fillLight);

    const contentGroup = new THREE.Group();
    scene.add(contentGroup);
    contentGroupRef.current = contentGroup;

    // Tiny live crosshair dot shown on the exact 3D surface under the pointer in Ruler mode
    const cursorDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, depthTest: false }),
    );
    cursorDot.visible = false;
    cursorDot.renderOrder = 25;
    scene.add(cursorDot);
    rulerCursorDotRef.current = cursorDot;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updateRay = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    };

    const hitSurfacePoint = (e: PointerEvent): THREE.Vector3 | null => {
      updateRay(e);
      const targets: THREE.Object3D[] = [
        ...partHandlesRef.current.map((h) => h.mesh),
        ...collectSolidMeshes(furnitureGroupRef.current),
        ...collectSolidMeshes(roomGroupRef.current),
      ];
      const hit = raycaster.intersectObjects(targets, false)[0];
      if (hit) return hit.point.clone();
      const floorPt = new THREE.Vector3();
      return raycaster.ray.intersectPlane(FLOOR_PLANE, floorPt) ? floorPt : null;
    };

    const hitHorizontalPlane = (
      e: PointerEvent,
      planeY: number,
    ): THREE.Vector3 | null => {
      updateRay(e);
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY);
      const pt = new THREE.Vector3();
      return raycaster.ray.intersectPlane(plane, pt) ? pt : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      const tool = animStateRef.current.activeTool;

      if (tool === 'ruler') {
        const pt = hitSurfacePoint(e);
        if (pt) {
          const next = beginRulerDrag(pt);
          rulerRef.current = next;
          setRulerState(next);
        }
        return;
      }

      if (tool === 'move' && furnitureGroupRef.current) {
        updateRay(e);
        const fMeshes = collectSolidMeshes(furnitureGroupRef.current);
        const fHit = raycaster.intersectObjects(fMeshes, false)[0];
        const furnId = fHit?.object.userData?.furnitureId as string | undefined;
        if (furnId && fHit) {
          const item = animStateRef.current.furniture.find(
            (f) => f.id === furnId,
          );
          if (item) {
            setSelectedFurnitureId(furnId);
            dragSessionRef.current = beginFurnitureDrag(
              furnId,
              item.xIn,
              item.zIn,
              fHit.point,
              animStateRef.current.plan.widthIn,
            );
            controls.enabled = false;
            renderer.domElement.style.cursor = 'grabbing';
          }
        } else {
          setSelectedFurnitureId(null);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const tool = animStateRef.current.activeTool;

      if (tool === 'ruler') {
        renderer.domElement.style.cursor = 'crosshair';
        const pt = hitSurfacePoint(e);
        if (rulerCursorDotRef.current) {
          rulerCursorDotRef.current.visible = Boolean(pt);
          if (pt) rulerCursorDotRef.current.position.copy(pt);
        }
        if (rulerRef.current.isDragging && pt) {
          const next = updateRulerDrag(rulerRef.current, pt);
          rulerRef.current = next;
          setRulerState(next);
        }
        return;
      }

      if (rulerCursorDotRef.current) {
        rulerCursorDotRef.current.visible = false;
      }

      if (tool === 'move') {
        const session = dragSessionRef.current;
        if (session) {
          const pt = hitHorizontalPlane(e, session.dragPlaneY);
          if (pt) {
            const { plan: p, onUpdateFurniture: upd } = animStateRef.current;
            const pos = applyFurnitureDrag(
              session,
              pt,
              p.widthIn,
              p.room.widthIn,
              p.room.depthIn,
            );
            upd(session.furnitureId, pos);
          }
          return;
        }
        if (furnitureGroupRef.current) {
          updateRay(e);
          const fMeshes = collectSolidMeshes(furnitureGroupRef.current);
          const fHit = raycaster.intersectObjects(fMeshes, false)[0];
          renderer.domElement.style.cursor = fHit ? 'grab' : 'default';
        }
        return;
      }

      if (tool === 'pan') {
        renderer.domElement.style.cursor = e.buttons === 1 ? 'grabbing' : 'grab';
        return;
      }

      // Default orbit/select hover
      updateRay(e);
      const meshes = partHandlesRef.current.map((h) => h.mesh);
      const hit = raycaster.intersectObjects(meshes, false)[0];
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
        renderer.domElement.style.cursor = 'default';
        setHoveredInfo(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const tool = animStateRef.current.activeTool;

      if (tool === 'ruler' && rulerRef.current.isDragging) {
        const pt = hitSurfacePoint(e) ?? undefined;
        const next = endRulerDrag(rulerRef.current, pt);
        rulerRef.current = next;
        setRulerState(next);
        return;
      }

      if (dragSessionRef.current) {
        dragSessionRef.current = null;
        controls.enabled = true;
        renderer.domElement.style.cursor = 'grab';
        return;
      }

      if (tool !== 'orbit') return;

      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      if (dx > 5 || dy > 5) return;

      // Check furniture click first so clicking a chair/bed highlights it even in Orbit mode
      if (furnitureGroupRef.current) {
        updateRay(e);
        const fMeshes = collectSolidMeshes(furnitureGroupRef.current);
        const fHit = raycaster.intersectObjects(fMeshes, false)[0];
        const furnId = fHit?.object.userData?.furnitureId as string | undefined;
        if (furnId) {
          setSelectedFurnitureId((prev) => (prev === furnId ? null : furnId));
          onSelectAssembly(null);
          return;
        }
      }

      updateRay(e);
      const meshes = partHandlesRef.current.map((h) => h.mesh);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      if (hit) {
        setSelectedFurnitureId(null);
        const { assemblyId } = hit.object.userData as { assemblyId: string };
        onSelectAssembly(
          animStateRef.current.selectedAssemblyId === assemblyId
            ? null
            : assemblyId,
        );
      } else {
        setSelectedFurnitureId(null);
        onSelectAssembly(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = mount.clientWidth || 800;
      const h = mount.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(mount);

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

      if (state.cameraPreset === 'inside' && pressedKeysRef.current.size > 0) {
        const speed = 0.08;
        const forward = new THREE.Vector3();
        camera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() > 0.0001) forward.normalize();
        const right = new THREE.Vector3()
          .crossVectors(forward, new THREE.Vector3(0, 1, 0))
          .normalize();
        const delta = new THREE.Vector3();
        if (
          pressedKeysRef.current.has('w') ||
          pressedKeysRef.current.has('arrowup')
        ) {
          delta.addScaledVector(forward, speed);
        }
        if (
          pressedKeysRef.current.has('s') ||
          pressedKeysRef.current.has('arrowdown')
        ) {
          delta.addScaledVector(forward, -speed);
        }
        if (
          pressedKeysRef.current.has('d') ||
          pressedKeysRef.current.has('arrowright')
        ) {
          delta.addScaledVector(right, speed);
        }
        if (
          pressedKeysRef.current.has('a') ||
          pressedKeysRef.current.has('arrowleft')
        ) {
          delta.addScaledVector(right, -speed);
        }
        camera.position.add(delta);
        controls.target.add(delta);
      }

      const clampSpanX = Math.max(7, (state.plan.room.widthIn * INCH_SCALE) * 0.65);
      const clampSpanY = Math.max(9, (state.plan.heightIn * INCH_SCALE) * 1.2);
      const clampSpanZ = Math.max(11, (state.plan.room.depthIn * INCH_SCALE) * 1.1);
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -clampSpanX, clampSpanX);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, clampSpanY);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -2, clampSpanZ);

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [onSelectAssembly]);

  // Rebuild parts & fasteners
  useEffect(() => {
    const contentGroup = contentGroupRef.current;
    if (!contentGroup) return;

    while (contentGroup.children.length > 0) {
      contentGroup.remove(contentGroup.children[0]);
    }

    const visibleParts = plan.parts.filter((p) => {
      if (p.phase > activePhase) return false;
      if (
        p.role === 'stud' &&
        viewMode !== 'xray' &&
        selectedAssemblyId !== p.assemblyId
      ) {
        return false;
      }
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

  // Re-frame camera & tune outdoor sky/shadows whenever switching projects or environment
  useEffect(() => {
    const scene = sceneRef.current;
    const keyLight = keyLightRef.current;
    const isOutdoor = plan.room.environment === 'outdoor';

    if (scene) {
      scene.background = isOutdoor ? new THREE.Color('#b8daf5') : null;
    }
    if (keyLight) {
      if (isOutdoor) {
        keyLight.position.set(24, 38, 28);
        keyLight.intensity = 1.25;
        keyLight.shadow.camera.left = -36;
        keyLight.shadow.camera.right = 36;
        keyLight.shadow.camera.top = 36;
        keyLight.shadow.camera.bottom = -36;
        keyLight.shadow.camera.far = 140;
      } else {
        keyLight.position.set(6, 12, 10);
        keyLight.intensity = 1.05;
        keyLight.shadow.camera.left = -10;
        keyLight.shadow.camera.right = 10;
        keyLight.shadow.camera.top = 10;
        keyLight.shadow.camera.bottom = -10;
        keyLight.shadow.camera.far = 50;
      }
      keyLight.shadow.camera.updateProjectionMatrix();
    }

    applyCameraPreset('iso');
  }, [plan.id, plan.room.environment, applyCameraPreset]);

  // Rebuild room envelope
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (roomGroupRef.current) scene.remove(roomGroupRef.current);
    const roomGroup = buildRoomGroup(plan.room, plan.widthIn, fit);
    scene.add(roomGroup);
    roomGroupRef.current = roomGroup;
  }, [plan.room, plan.widthIn, fit]);

  // Rebuild 3D dimensions overlay
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (dimGroupRef.current) {
      scene.remove(dimGroupRef.current);
      dimGroupRef.current = null;
    }
    if (showDimensions) {
      const dimGroup = buildProjectDimensionsGroup(plan, selectedAssemblyId);
      scene.add(dimGroup);
      dimGroupRef.current = dimGroup;
    }
  }, [plan, selectedAssemblyId, showDimensions]);

  // Rebuild interactive ruler line
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (rulerGroupRef.current) {
      scene.remove(rulerGroupRef.current);
      rulerGroupRef.current = null;
    }
    if (rulerState.start) {
      const rGroup = buildRulerMeasurementGroup(rulerState.start, rulerState.end);
      scene.add(rGroup);
      rulerGroupRef.current = rGroup;
    }
  }, [rulerState]);

  // Rebuild room furniture
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (furnitureGroupRef.current) {
      scene.remove(furnitureGroupRef.current);
      furnitureGroupRef.current = null;
    }
    if (furniture.length > 0) {
      const fGroup = buildFurnitureGroup(
        furniture,
        plan.widthIn,
        showDimensions,
        selectedFurnitureId,
      );
      scene.add(fGroup);
      furnitureGroupRef.current = fGroup;
    }
  }, [furniture, plan.widthIn, showDimensions, selectedFurnitureId]);

  const selectedFurniture = furniture.find(
    (f) => f.id === selectedFurnitureId,
  );

  const measuredIn = computeDistanceInches(rulerState.start, rulerState.end);

  const bottomText =
    hoveredInfo ??
    (activeTool === 'ruler'
      ? 'Ruler: Click and drag anywhere on blocks or floor to measure · Esc to exit'
      : activeTool === 'move'
        ? 'Move Tool: Click and drag any chair, bed, or furniture across the floor'
        : activeTool === 'pan'
          ? 'Hand Tool: Left-drag to pan camera · Right-drag to rotate'
          : cameraPreset === 'inside'
            ? 'Inside Room (5\'4" eye level) · Drag to look 360° · WASD/Arrows to walk'
            : 'Click any section to pop out · Drag to orbit · Press R to recenter');

  return (
    <div className={styles.viewportShell}>
      <div ref={mountRef} className={styles.canvasMount} />

      <div
        className={`${styles.bottomBar} ${
          hoveredInfo ? styles.bottomBarHighlight : ''
        }`}
      >
        {bottomText}
      </div>

      <div className={styles.hudBottomRight}>
        {activeTool === 'ruler' && (
          <div className={styles.statusBanner}>
            {measuredIn !== null && measuredIn > 0 ? (
              <>
                <strong>
                  {measuredIn}" ({formatFeetInches(measuredIn)})
                </strong>
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={() =>
                    setRulerState({ start: null, end: null, isDragging: false })
                  }
                >
                  Clear
                </button>
              </>
            ) : (
              <span>Click and drag to measure any distance</span>
            )}
          </div>
        )}

        {selectedFurniture && (
          <div
            className={styles.furnitureMenu}
            role="region"
            aria-label="Selected furniture actions"
          >
            <span className={styles.furnMenuName}>
              {selectedFurniture.name} ({selectedFurniture.rotationDeg}°)
            </span>
            <button
              type="button"
              className={styles.furnMenuBtn}
              title="Rotate left 45°"
              onClick={() =>
                onUpdateFurniture(selectedFurniture.id, {
                  rotationDeg: (selectedFurniture.rotationDeg + 315) % 360,
                })
              }
            >
              <RotateCcw size={12} />
              -45°
            </button>
            <button
              type="button"
              className={styles.furnMenuBtn}
              title="Rotate right 45°"
              onClick={() =>
                onUpdateFurniture(selectedFurniture.id, {
                  rotationDeg: (selectedFurniture.rotationDeg + 45) % 360,
                })
              }
            >
              <RotateCw size={12} />
              +45°
            </button>
            <input
              type="color"
              aria-label={`Recolor ${selectedFurniture.name}`}
              className={styles.furnColorInput}
              value={selectedFurniture.colorHex}
              onChange={(e) =>
                onUpdateFurniture(selectedFurniture.id, {
                  colorHex: e.target.value,
                })
              }
            />
            <button
              type="button"
              className={styles.furnMenuBtn}
              title="Delete furniture"
              onClick={() => {
                onRemoveFurniture(selectedFurniture.id);
                setSelectedFurnitureId(null);
              }}
            >
              <Trash2 size={12} />
            </button>
            <button
              type="button"
              className={styles.furnMenuBtn}
              title="Deselect"
              onClick={() => setSelectedFurnitureId(null)}
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div className={styles.hudRow}>
          <div className={styles.toolbar} role="toolbar" aria-label="Camera views">
            {CAMERA_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`${styles.toolBtn} ${
                  cameraPreset === p.id ? styles.toolBtnActive : ''
                }`}
                onClick={() => applyCameraPreset(p.id)}
              >
                {p.label}
              </button>
            ))}
            <span className={styles.divider} />
            <button
              type="button"
              className={styles.toolBtn}
              title="Recenter camera (R)"
              onClick={() => applyCameraPreset('iso')}
            >
              <LocateFixed size={13} />
              Reset
            </button>
            {selectedAssemblyId && (
              <button
                type="button"
                className={styles.toolBtn}
                title="Focus selected section"
                onClick={focusSelectedAssembly}
              >
                <Crosshair size={13} />
              </button>
            )}
          </div>
        </div>

        <div className={styles.hudRow}>
          <div
            className={styles.toolbar}
            role="toolbar"
            aria-label="Mouse tools"
          >
            {TOOL_BUTTONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`${styles.toolBtn} ${
                  activeTool === id ? styles.toolBtnActive : ''
                }`}
                onClick={() => setActiveTool(id)}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
