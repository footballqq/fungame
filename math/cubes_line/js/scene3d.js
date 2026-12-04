import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { computeDiagonalData } from './math_engine.js';

const LAYER_COLORS = [
  0x3b82f6, // 第 1 层: 蓝
  0x10b981, // 第 2 层: 绿
  0xf59e0b, // 第 3 层: 琥珀
  0x8b5cf6, // 第 4 层: 紫
  0xec4899, // 第 5 层: 粉
  0x06b6d4, // 第 6 层: 青
  0xf97316, // 第 7 层: 橙
  0x6366f1  // 第 8 层: 靛蓝
];

/**
 * 3D 长方体体对角线实验室控制器（Three.js + 2D 俯视图投影 Canvas）
 */
export class DiagonalLab3D {
  constructor(containerEl, topCanvasEl, onProgressCallback) {
    this.container = containerEl;
    this.topCanvas = topCanvasEl;
    this.topCtx = topCanvasEl.getContext('2d');
    this.onProgressCallback = onProgressCallback;

    this.state = {
      a: 3,
      b: 2,
      c: 1,
      t: 1.0,
      isPlaying: false,
      speed: 1,
      showUncrossedGrid: true,
      colorByLayer: true,
      showMarkers: true,
      data: null
    };

    this.crossedCubeMeshes = [];
    this.markerMeshes = [];
    this.uncrossedGridObj = null;
    this.activeTubeMesh = null;
    this.movingDotMesh = null;
    this.diagStart = new THREE.Vector3();
    this.diagEnd = new THREE.Vector3();
    this.diagDir = new THREE.Vector3();
    this.diagLength = 1;

    this.camAnim = {
      active: false,
      startPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      startTarget: new THREE.Vector3(),
      endTarget: new THREE.Vector3(),
      startFov: 45,
      endFov: 45,
      progress: 0,
      duration: 0.65
    };

    this.clock = new THREE.Clock();
    this._initThree();
    this.applyDimensions(3, 2, 1, true);
    this._animate();
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf1f5f9);

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    this.camera.position.set(6, 5, 6);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxDistance = 60;
    this.controls.minDistance = 2;

    this.controls.addEventListener('start', () => {
      this.camAnim.active = false;
    });

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.78);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.75);
    dirLight1.position.set(10, 18, 12);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xe0f2fe, 0.45);
    dirLight2.position.set(-12, -6, -10);
    this.scene.add(dirLight2);

    this.cuboidGroup = new THREE.Group();
    this.scene.add(this.cuboidGroup);

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  _createLabelSprite(text, colorHex = '#334155') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 38px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const metrics = ctx.measureText(text);
    const padX = 24;
    const w = Math.min(240, metrics.width + padX * 2);
    const h = 58;
    const x = (256 - w) / 2;
    const y = (96 - h) / 2;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = colorHex;
    ctx.fillText(text, 128, 49);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const material = new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(1.4, 0.525, 1);
    sprite.renderOrder = 20;
    return sprite;
  }

  _getCubeColor(cube, idx, total) {
    if (this.state.colorByLayer) {
      return LAYER_COLORS[cube.iy % LAYER_COLORS.length];
    }
    const ratio = total > 1 ? idx / (total - 1) : 0;
    return new THREE.Color().setHSL(0.54 + ratio * 0.16, 0.78, 0.52).getHex();
  }

  rebuildScene() {
    while (this.cuboidGroup.children.length > 0) {
      const child = this.cuboidGroup.children[0];
      this.cuboidGroup.remove(child);
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }

    this.crossedCubeMeshes = [];
    this.markerMeshes = [];

    const { a, b, c, cubes, events } = this.state.data;
    const ox = -a / 2;
    const oy = -c / 2;
    const oz = -b / 2;

    // 外框
    const outerGeo = new THREE.BoxGeometry(a, c, b);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    const outerMat = new THREE.LineBasicMaterial({ color: 0x1e293b, linewidth: 2 });
    this.cuboidGroup.add(new THREE.LineSegments(outerEdges, outerMat));
    outerGeo.dispose();

    // 坐标轴标签
    const labelA = this._createLabelSprite(`长 a=${a}`, '#e11d48');
    labelA.position.set(0, oy - 0.45, oz + b + 0.45);
    this.cuboidGroup.add(labelA);

    const labelB = this._createLabelSprite(`宽 b=${b}`, '#059669');
    labelB.position.set(ox + a + 0.55, oy - 0.45, 0);
    this.cuboidGroup.add(labelB);

    const labelC = this._createLabelSprite(`高 c=${c}`, '#2563eb');
    labelC.position.set(ox - 0.55, 0, oz + b + 0.35);
    this.cuboidGroup.add(labelC);

    // 未穿过网格线框
    const gridVerts = [];
    for (let y = 0; y <= c; y++) {
      for (let z = 0; z <= b; z++) {
        gridVerts.push(ox, oy + y, oz + z, ox + a, oy + y, oz + z);
      }
    }
    for (let x = 0; x <= a; x++) {
      for (let z = 0; z <= b; z++) {
        gridVerts.push(ox + x, oy, oz + z, ox + x, oy + c, oz + z);
      }
    }
    for (let x = 0; x <= a; x++) {
      for (let y = 0; y <= c; y++) {
        gridVerts.push(ox + x, oy + y, oz, ox + x, oy + y, oz + b);
      }
    }
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3));
    const gridMat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.28 });
    this.uncrossedGridObj = new THREE.LineSegments(gridGeo, gridMat);
    this.uncrossedGridObj.visible = this.state.showUncrossedGrid;
    this.cuboidGroup.add(this.uncrossedGridObj);

    // 被穿过的单位小正方体
    const unitBoxGeo = new THREE.BoxGeometry(0.96, 0.96, 0.96);
    const unitEdgeGeo = new THREE.EdgesGeometry(unitBoxGeo);

    cubes.forEach((cube, idx) => {
      const group = new THREE.Group();
      group.position.set(ox + cube.ix + 0.5, oy + cube.iy + 0.5, oz + cube.iz + 0.5);
      const baseColor = this._getCubeColor(cube, idx, cubes.length);

      const mat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.58,
        roughness: 0.2,
        metalness: 0.05,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(unitBoxGeo, mat);

      const edgeMat = new THREE.LineBasicMaterial({ color: baseColor, transparent: true, opacity: 0.95 });
      const edges = new THREE.LineSegments(unitEdgeGeo, edgeMat);

      group.add(mesh);
      group.add(edges);
      this.cuboidGroup.add(group);
      this.crossedCubeMeshes.push({ group, mesh, edges, cube, baseColor });
    });

    // 体对角线与光点
    this.diagStart.set(ox, oy, oz);
    this.diagEnd.set(ox + a, oy + c, oz + b);
    this.diagDir.subVectors(this.diagEnd, this.diagStart);
    this.diagLength = this.diagDir.length();
    const diagUnitDir = this.diagDir.clone().normalize();

    const dashGeo = new THREE.BufferGeometry().setFromPoints([this.diagStart, this.diagEnd]);
    const dashMat = new THREE.LineDashedMaterial({
      color: 0xef4444,
      dashSize: 0.18,
      gapSize: 0.12,
      transparent: true,
      opacity: 0.55
    });
    const dashLine = new THREE.Line(dashGeo, dashMat);
    dashLine.computeLineDistances();
    this.cuboidGroup.add(dashLine);

    const tubeGeo = new THREE.CylinderGeometry(0.045, 0.045, 1, 16);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      roughness: 0.3
    });
    this.activeTubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    this.activeTubeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diagUnitDir);
    this.cuboidGroup.add(this.activeTubeMesh);

    const dotGeo = new THREE.SphereGeometry(0.11, 20, 20);
    const dotMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xef4444,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    this.movingDotMesh = new THREE.Mesh(dotGeo, dotMat);
    this.movingDotMesh.renderOrder = 15;
    this.cuboidGroup.add(this.movingDotMesh);

    // 穿越事件标记球
    const markerGeo = new THREE.SphereGeometry(0.085, 16, 16);
    events.forEach((ev) => {
      let color = 0x3b82f6;
      let scale = 1.0;
      if (ev.type === 'edge') {
        color = 0xf59e0b;
        scale = 1.25;
      } else if (ev.type === 'vertex') {
        color = 0xe11d48;
        scale = 1.45;
      }
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.4,
        roughness: 0.25
      });
      const m = new THREE.Mesh(markerGeo, mat);
      m.position.lerpVectors(this.diagStart, this.diagEnd, ev.t);
      m.scale.setScalar(scale);
      m.renderOrder = 12;
      this.cuboidGroup.add(m);
      this.markerMeshes.push({ mesh: m, t: ev.t, baseScale: scale });
    });

    this.updateProgressVisuals();
  }

  updateCubeColors() {
    const total = this.crossedCubeMeshes.length;
    this.crossedCubeMeshes.forEach((item, idx) => {
      const col = this._getCubeColor(item.cube, idx, total);
      item.baseColor = col;
      item.mesh.material.color.setHex(col);
      item.edges.material.color.setHex(col);
    });
  }

  updateProgressVisuals() {
    const t = this.state.t;
    const { cubes, events } = this.state.data;

    if (this.activeTubeMesh) {
      if (t <= 0.0005) {
        this.activeTubeMesh.visible = false;
      } else {
        this.activeTubeMesh.visible = true;
        this.activeTubeMesh.scale.set(1, this.diagLength * t, 1);
        this.activeTubeMesh.position.lerpVectors(this.diagStart, this.diagEnd, t * 0.5);
      }
    }

    if (this.movingDotMesh) {
      this.movingDotMesh.position.lerpVectors(this.diagStart, this.diagEnd, t);
    }

    let activeIdx = -1;
    if (t > 0) {
      activeIdx = cubes.findIndex((c) => t >= c.tStart && t <= c.tEnd + 1e-9);
      if (activeIdx === -1) activeIdx = cubes.length - 1;
    }

    this.crossedCubeMeshes.forEach((item, idx) => {
      const { group, mesh, edges, cube, baseColor } = item;
      if (t <= cube.tStart && t < 1) {
        group.visible = false;
      } else {
        group.visible = true;
        const isCurrent = idx === activeIdx && t > 0 && t < 1;
        const enterProgress = Math.min(1, (t - cube.tStart) / Math.max(0.02, (cube.tEnd - cube.tStart) * 0.35));
        const s = 0.7 + 0.3 * enterProgress;
        group.scale.setScalar(isCurrent ? s * 1.03 : s);

        if (isCurrent) {
          mesh.material.opacity = 0.78;
          mesh.material.emissive.setHex(baseColor);
          mesh.material.emissiveIntensity = 0.28;
          edges.material.color.setHex(0x0f172a);
        } else {
          mesh.material.opacity = 0.48;
          mesh.material.emissive.setHex(0x000000);
          mesh.material.emissiveIntensity = 0;
          edges.material.color.setHex(baseColor);
        }
      }
    });

    this.markerMeshes.forEach((item) => {
      item.mesh.visible = this.state.showMarkers && t >= item.t - 1e-6;
    });

    this._drawTopDownMiniMap();

    if (this.onProgressCallback) {
      this.onProgressCallback(this.state, activeIdx, events);
    }
  }

  _drawTopDownMiniMap() {
    const { a, b, cubes } = this.state.data;
    const t = this.state.t;
    const dpr = window.devicePixelRatio || 1;
    const cssW = 260;
    const cssH = 170;

    if (this.topCanvas.width !== cssW * dpr || this.topCanvas.height !== cssH * dpr) {
      this.topCanvas.width = cssW * dpr;
      this.topCanvas.height = cssH * dpr;
    }

    const ctx = this.topCtx;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    const pad = 22;
    const cellSize = Math.min((cssW - pad * 2) / a, (cssH - pad * 2) / b);
    const gridW = cellSize * a;
    const gridH = cellSize * b;
    const startX = (cssW - gridW) / 2;
    const startY = (cssH - gridH) / 2;

    const cellCounts = new Map();
    cubes.forEach((cube) => {
      if (t > cube.tStart || t >= 1) {
        const key = `${cube.ix},${cube.iz}`;
        cellCounts.set(key, (cellCounts.get(key) || 0) + 1);
      }
    });

    for (let ix = 0; ix < a; ix++) {
      for (let iz = 0; iz < b; iz++) {
        const x = startX + ix * cellSize;
        const y = startY + iz * cellSize;
        const count = cellCounts.get(`${ix},${iz}`) || 0;

        if (count > 0) {
          ctx.fillStyle = count > 1 ? 'rgba(244, 63, 94, 0.28)' : 'rgba(59, 130, 246, 0.22)';
          ctx.fillRect(x, y, cellSize, cellSize);
          if (count > 1) {
            ctx.fillStyle = '#be123c';
            ctx.font = `bold ${Math.max(10, Math.min(13, cellSize * 0.35))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`×${count}`, x + cellSize / 2, y + cellSize / 2);
          }
        } else {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(x, y, cellSize, cellSize);
        }
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellSize, cellSize);
      }
    }

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(startX, startY, gridW, gridH);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`长 a = ${a}`, startX + gridW / 2, startY + gridH + 14);

    ctx.save();
    ctx.translate(startX - 11, startY + gridH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`宽 b = ${b}`, 0, 0);
    ctx.restore();

    ctx.beginPath();
    ctx.setLineDash([4, 3]);
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX + gridW, startY + gridH);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    const curX = startX + gridW * t;
    const curY = startY + gridH * t;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(curX, curY);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  animateCameraTo(viewType) {
    const { a, b, c } = this.state;
    const maxDim = Math.max(a, b, c);
    this.camAnim.startPos.copy(this.camera.position);
    this.camAnim.startTarget.copy(this.controls.target);
    this.camAnim.startFov = this.camera.fov;
    this.camAnim.endTarget.set(0, 0, 0);
    this.camAnim.progress = 0;
    this.camAnim.active = true;

    if (viewType === '3d') {
      this.camAnim.endFov = 45;
      const dist = maxDim * 1.9 + 2.2;
      this.camAnim.endPos.set(dist * 0.85, dist * 0.72, dist * 0.95);
    } else if (viewType === 'top') {
      this.camAnim.endFov = 18;
      const dist = Math.max(a, b) * 3.8 + 4;
      this.camAnim.endPos.set(0, dist, 0.001);
    } else if (viewType === 'front') {
      this.camAnim.endFov = 32;
      const dist = Math.max(a, c) * 2.4 + 3;
      this.camAnim.endPos.set(0, 0, dist);
    } else if (viewType === 'side') {
      this.camAnim.endFov = 32;
      const dist = Math.max(b, c) * 2.4 + 3;
      this.camAnim.endPos.set(dist, 0, 0);
    }
  }

  applyDimensions(a, b, c, resetCam = false) {
    this.state.a = a;
    this.state.b = b;
    this.state.c = c;
    this.state.data = computeDiagonalData(a, b, c);
    this.rebuildScene();
    if (resetCam) {
      this.animateCameraTo('3d');
    }
  }

  setProgress(t) {
    this.state.t = Math.max(0, Math.min(1, t));
    this.updateProgressVisuals();
  }

  setPlaying(playing) {
    this.state.isPlaying = playing;
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);

    if (this.state.isPlaying) {
      this.state.t += dt * 0.22 * this.state.speed;
      if (this.state.t >= 1) {
        this.state.t = 1;
        this.state.isPlaying = false;
      }
      this.updateProgressVisuals();
    }

    if (this.camAnim.active) {
      this.camAnim.progress = Math.min(1, this.camAnim.progress + dt / this.camAnim.duration);
      const ease = 1 - Math.pow(1 - this.camAnim.progress, 3);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, ease);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, ease);
      this.camera.fov = THREE.MathUtils.lerp(this.camAnim.startFov, this.camAnim.endFov, ease);
      this.camera.updateProjectionMatrix();
      if (this.camAnim.progress >= 1) {
        this.camAnim.active = false;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
