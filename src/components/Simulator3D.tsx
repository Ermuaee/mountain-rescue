'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SIM_CHECKPOINTS, type WeatherPreset } from '@/lib/scenarios';

/** Позиции контрольных точек вдоль тропы (z уменьшается по мере подъёма). */
const pathX = (z: number) => 10 * Math.sin(z * 0.03);
const CHECKPOINTS: [number, number][] = Array.from({ length: SIM_CHECKPOINTS }, (_, i) => 60 - (140 / Math.max(1, SIM_CHECKPOINTS - 1)) * i).map((z) => [pathX(z), z] as [number, number]);
const START: [number, number] = [pathX(92), 92];

function height(x: number, z: number) {
  const rise = Math.max(0, 40 - z) * 0.16; // подъём к хребту
  const hills = 6 * Math.sin(x * 0.05) * Math.cos(z * 0.04) + 3 * Math.sin(x * 0.13 + z * 0.07);
  const valley = Math.exp(-((x - pathX(z)) ** 2) / 120); // тропа идёт по более ровной полосе
  const sides = Math.min(30, Math.abs(x) * 0.25) ** 1.25;
  return rise + hills * (1 - 0.7 * valley) + sides * 0.6;
}

const PRESETS: Record<WeatherPreset, { sky: number; fog: number; light: number; precip: 'none' | 'rain' | 'snow'; lightning?: boolean }> = {
  clear: { sky: 0x8ecae6, fog: 0.004, light: 1.3, precip: 'none' },
  cloudy: { sky: 0x9aa5ad, fog: 0.008, light: 0.9, precip: 'none' },
  fog: { sky: 0xb8c0c4, fog: 0.035, light: 0.7, precip: 'none' },
  rain: { sky: 0x5c6a73, fog: 0.015, light: 0.6, precip: 'rain' },
  storm: { sky: 0x2b3238, fog: 0.018, light: 0.4, precip: 'rain', lightning: true },
  snow: { sky: 0xc9d3d8, fog: 0.022, light: 0.8, precip: 'snow' },
  dusk: { sky: 0x3b3355, fog: 0.012, light: 0.35, precip: 'none' },
};

type Props = { weather: WeatherPreset; paused: boolean; target: number; onReach: (i: number) => void };

export default function Simulator3D({ weather, paused, target, onReach }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const keys = useRef<Record<string, boolean>>({});
  const live = useRef({ weather, paused, target, onReach });
  live.current = { weather, paused, target, onReach };

  useEffect(() => {
    const el = mount.current;
    if (!el) return;

    // ---------- Сцена ----------
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x8ecae6, 0.006);
    const camera = new THREE.PerspectiveCamera(60, el.clientWidth / el.clientHeight, 0.1, 600);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x223322, 0.8);
    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(40, 80, 30);
    scene.add(hemi, sun);

    // ---------- Рельеф ----------
    const geo = new THREE.PlaneGeometry(220, 220, 140, 140);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors: number[] = [];
    const cGrass = new THREE.Color(0x2f6b45), cRock = new THREE.Color(0x6b6f72), cSnow = new THREE.Color(0xf4f7f8);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const y = height(x, z);
      pos.setY(i, y);
      const c = y < 12 ? cGrass.clone() : y < 24 ? cGrass.clone().lerp(cRock, (y - 12) / 12) : y < 30 ? cRock.clone().lerp(cSnow, (y - 24) / 6) : cSnow.clone();
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrain = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    scene.add(terrain);

    // Тропа
    const trailPts: THREE.Vector3[] = [];
    for (let z = 96; z >= -90; z -= 2) trailPts.push(new THREE.Vector3(pathX(z), height(pathX(z), z) + 0.15, z));
    const trail = new THREE.Line(new THREE.BufferGeometry().setFromPoints(trailPts), new THREE.LineBasicMaterial({ color: 0xd9b26f }));
    scene.add(trail);

    // Деревья (ели) — instanced
    const treeGeo = new THREE.ConeGeometry(1.2, 4, 6);
    treeGeo.translate(0, 2, 0);
    const trees = new THREE.InstancedMesh(treeGeo, new THREE.MeshLambertMaterial({ color: 0x1d4d33, flatShading: true }), 350);
    const m4 = new THREE.Matrix4();
    let placed = 0;
    for (let i = 0; i < 2000 && placed < 350; i++) {
      const x = (Math.random() - 0.5) * 200, z = (Math.random() - 0.5) * 200;
      const y = height(x, z);
      if (y > 18 || Math.abs(x - pathX(z)) < 5) continue;
      const s = 0.7 + Math.random() * 0.8;
      m4.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
      trees.setMatrixAt(placed++, m4);
    }
    trees.count = placed;
    scene.add(trees);

    // Игрок
    const player = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.4, 10), new THREE.MeshLambertMaterial({ color: 0xf97316 }));
    body.position.y = 0.9;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), new THREE.MeshLambertMaterial({ color: 0xf1c27d }));
    head.position.y = 1.95;
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.35), new THREE.MeshLambertMaterial({ color: 0x14b8a6 }));
    pack.position.set(0, 1.0, 0.45);
    player.add(body, head, pack);
    scene.add(player);
    let px = START[0], pz = START[1], heading = Math.PI; // смотрим в сторону -z

    // Маяк контрольной точки
    const beacon = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.18, 8, 32), new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));
    ring.rotation.x = Math.PI / 2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 30, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
    pillar.position.y = 15;
    beacon.add(ring, pillar);
    scene.add(beacon);
    // Пройденные точки — флажки
    const flags = CHECKPOINTS.map(([x, z]) => {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.4, 4), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
      f.position.set(x, height(x, z) + 0.7, z);
      f.visible = false;
      scene.add(f);
      return f;
    });

    // Осадки
    const N = 3000;
    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pArr[i * 3] = (Math.random() - 0.5) * 80; pArr[i * 3 + 1] = Math.random() * 40; pArr[i * 3 + 2] = (Math.random() - 0.5) * 80; }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xaecbe0, size: 0.15, transparent: true, opacity: 0.8 });
    const precip = new THREE.Points(pGeo, pMat);
    scene.add(precip);

    // ---------- Ввод ----------
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName?.match(/INPUT|TEXTAREA|SELECT/)) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      keys.current[e.key.toLowerCase()] = true;
    };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    const ro = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
    });
    ro.observe(el);

    // ---------- Цикл ----------
    const clock = new THREE.Clock();
    const skyColor = new THREE.Color();
    let flash = 0;
    let raf = 0;
    const camPos = new THREE.Vector3(px, height(px, pz) + 8, pz + 14);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const { weather: w, paused: p, target: tg } = live.current;
      const preset = PRESETS[w];
      const k = keys.current;

      // Движение
      if (!p) {
        const speedMul = w === 'storm' || w === 'snow' ? 0.7 : w === 'fog' || w === 'dusk' ? 0.85 : 1;
        if (k['a'] || k['arrowleft'] || k['ф']) heading += 2.2 * dt;
        if (k['d'] || k['arrowright'] || k['в']) heading -= 2.2 * dt;
        const fwd = (k['w'] || k['arrowup'] || k['ц'] ? 1 : 0) - (k['s'] || k['arrowdown'] || k['ы'] ? 1 : 0);
        if (fwd) {
          const nx = px + Math.sin(heading) * fwd * 11 * speedMul * dt;
          const nz = pz + Math.cos(heading) * fwd * 11 * speedMul * dt;
          const slope = height(nx, nz) - height(px, pz);
          if (slope < 1.2) { px = Math.max(-100, Math.min(100, nx)); pz = Math.max(-100, Math.min(100, nz)); }
          body.position.y = 0.9 + Math.abs(Math.sin(clock.elapsedTime * 10)) * 0.08;
        }
      }
      const py = height(px, pz);
      player.position.set(px, py, pz);
      player.rotation.y = heading;

      // Маяк
      const cp = CHECKPOINTS[tg];
      beacon.visible = !!cp;
      if (cp) {
        beacon.position.set(cp[0], height(cp[0], cp[1]) + 0.3, cp[1]);
        ring.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.1);
        if (!p && Math.hypot(px - cp[0], pz - cp[1]) < 3.5) live.current.onReach(tg);
      }
      flags.forEach((f, i) => { f.visible = i < tg; });

      // Камера
      const desired = new THREE.Vector3(px - Math.sin(heading) * 12, py + 7, pz - Math.cos(heading) * 12);
      camPos.lerp(desired, 1 - Math.pow(0.001, dt));
      camera.position.copy(camPos);
      camera.lookAt(px, py + 2, pz);

      // Погода
      skyColor.setHex(preset.sky);
      if (preset.lightning && Math.random() < 0.004) flash = 1;
      flash = Math.max(0, flash - dt * 3);
      const bg = skyColor.clone().lerp(new THREE.Color(0xffffff), flash * 0.7);
      scene.background = bg;
      (scene.fog as THREE.FogExp2).color.copy(bg);
      (scene.fog as THREE.FogExp2).density += (preset.fog - (scene.fog as THREE.FogExp2).density) * Math.min(1, dt * 2);
      sun.intensity += (preset.light + flash * 2 - sun.intensity) * Math.min(1, dt * 3);
      hemi.intensity = 0.4 + preset.light * 0.4;
      precip.visible = preset.precip !== 'none';
      if (precip.visible) {
        pMat.color.setHex(preset.precip === 'snow' ? 0xffffff : 0xaecbe0);
        pMat.size = preset.precip === 'snow' ? 0.35 : 0.12;
        const fall = preset.precip === 'snow' ? 4 : 30;
        for (let i = 0; i < N; i++) {
          let y = pArr[i * 3 + 1] - fall * dt;
          if (y < 0) y += 40;
          pArr[i * 3 + 1] = y;
          if (preset.precip === 'snow') pArr[i * 3] += Math.sin(clock.elapsedTime + i) * 0.01;
        }
        pGeo.attributes.position.needsUpdate = true;
        precip.position.set(px, py - 5, pz);
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose?.();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  const hold = (key: string) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); keys.current[key] = true; },
    onPointerUp: () => { keys.current[key] = false; },
    onPointerLeave: () => { keys.current[key] = false; },
    onPointerCancel: () => { keys.current[key] = false; },
  });
  const btn = 'grid h-14 w-14 select-none place-items-center rounded-full bg-black/40 text-2xl text-white ring-1 ring-white/30 active:bg-glacier-400/60 touch-none';

  return (
    <div className="relative h-full w-full">
      <div ref={mount} className="h-full w-full" />
      <div className="absolute bottom-4 left-4 grid grid-cols-3 gap-2" aria-label="Touch controls">
        <span />
        <button className={btn} aria-label="Forward" {...hold('w')}>▲</button>
        <span />
        <button className={btn} aria-label="Turn left" {...hold('a')}>◀</button>
        <button className={btn} aria-label="Back" {...hold('s')}>▼</button>
        <button className={btn} aria-label="Turn right" {...hold('d')}>▶</button>
      </div>
    </div>
  );
}
