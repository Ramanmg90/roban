"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const COLORS = { red: 0xb4534f, green: 0x5f8f72, blue: 0x4f709c, orange: 0xc98250 };
const XS = [-10, -5, 0, 5, 10];
const ZS = [-7.5, -2.5, 2.5, 7.5];

// a closed street loop with rounded corners
function loop(x0, x1, z0, z1, r = 0.9) {
  const v = (x, z) => new THREE.Vector3(x, 0, z);
  const path = new THREE.CurvePath();
  const line = (a, b) => path.add(new THREE.LineCurve3(a, b));
  const turn = (a, c, b) => path.add(new THREE.QuadraticBezierCurve3(a, c, b));
  line(v(x0 + r, z0), v(x1 - r, z0));
  turn(v(x1 - r, z0), v(x1, z0), v(x1, z0 + r));
  line(v(x1, z0 + r), v(x1, z1 - r));
  turn(v(x1, z1 - r), v(x1, z1), v(x1 - r, z1));
  line(v(x1 - r, z1), v(x0 + r, z1));
  turn(v(x0 + r, z1), v(x0, z1), v(x0, z1 - r));
  line(v(x0, z1 - r), v(x0, z0 + r));
  turn(v(x0, z0 + r), v(x0, z0), v(x0 + r, z0));
  return path;
}

const ROUTES = [
  loop(-5, 5, -2.5, 2.5), loop(0, 10, -7.5, -2.5), loop(-10, 0, 2.5, 7.5),
  loop(5, 10, -2.5, 7.5), loop(-10, -5, -7.5, 2.5), loop(-5, 5, 2.5, 7.5),
];
const START = [0.08, 0.62, 0.4, 0.15, 0.7, 0.9];

export default function Scene({ fleet, selected, onSelect }) {
  const host = useRef(null);
  const label = useRef(null);
  const sel = useRef(selected);
  const pick = useRef(onSelect);
  sel.current = selected;
  pick.current = onSelect;

  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      el.dataset.nogl = "true";
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe4e9ee);
    scene.fog = new THREE.Fog(0xe4e9ee, 34, 62);
    const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 120);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xaab4c0, 1.9));
    const sun = new THREE.DirectionalLight(0xfff4e6, 1.5);
    sun.position.set(-9, 18, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 });
    scene.add(sun);

    const cache = new Map();
    const mat = (color, roughness = 0.8) => {
      const k = color + ":" + roughness;
      if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness }));
      return cache.get(k);
    };
    const add = (geo, m, x = 0, y = 0, z = 0, parent = scene) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const block = (w, h, d, color, x, y, z, r = 0.06, parent) => add(new RoundedBoxGeometry(w, h, d, 2, r), mat(color), x, y, z, parent);

    // streets are the ground; city blocks sit on top of it
    add(new THREE.PlaneGeometry(90, 70), mat(0xfafbfc), 0, 0, 0).rotation.x = -Math.PI / 2;
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const spans = (a) => [a[0] - 5, ...a, a[a.length - 1] + 5];
    const xs = spans(XS), zs = spans(ZS);
    for (let i = 0; i < xs.length - 1; i++)
      for (let j = 0; j < zs.length - 1; j++) {
        const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
        const park = (i === 2 && j === 2) || (i === 4 && j === 1);
        block(3.7, 0.12, 3.7, park ? 0xc3d6c8 : 0xdbe1e7, cx, 0.04, cz, 0.05);
        if (park) {
          for (let k = 0; k < 9; k++) {
            const x = cx - 1.2 + (k % 3) * 1.2 + rnd() * 0.3, z = cz - 1.2 + Math.floor(k / 3) * 1.2 + rnd() * 0.3;
            add(new THREE.IcosahedronGeometry(0.22 + rnd() * 0.12, 1), mat(0x7fa68c), x, 0.42, z);
            add(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 6), mat(0x8d8378), x, 0.2, z);
          }
          continue;
        }
        for (const dx of [-0.85, 0.85])
          for (const dz of [-0.85, 0.85]) {
            if (rnd() < 0.18) continue;
            const w = 1.15 + rnd() * 0.35, h = 0.25 + rnd() * rnd() * 2.1;
            const tone = [0xf4f6f8, 0xeaeef2, 0xdfe5eb][(rnd() * 3) | 0];
            block(w, h, w, tone, cx + dx, h / 2 + 0.08, cz + dz);
            if (h > 0.9) block(w * 0.5, 0.12, w * 0.5, 0xccd4dd, cx + dx, h + 0.14, cz + dz, 0.03);
          }
      }

    // car bodies are extruded from a side profile
    const extrude = (pts, depth, bevel) => {
      const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 });
      g.translate(0, 0, -depth / 2);
      return g;
    };
    const sedan = [[-0.6, 0.14], [0.6, 0.14], [0.62, 0.3], [0.52, 0.38], [-0.54, 0.4], [-0.62, 0.3]];
    const cabin = [[-0.36, 0.38], [0.26, 0.37], [0.06, 0.59], [-0.22, 0.59]];
    const van = [[-0.66, 0.14], [0.68, 0.14], [0.7, 0.34], [0.52, 0.42], [-0.66, 0.44]];
    const vanCabin = [[-0.64, 0.42], [0.5, 0.41], [0.36, 0.68], [-0.62, 0.68]];
    const wheel = new THREE.CylinderGeometry(0.12, 0.12, 0.09, 18).rotateX(Math.PI / 2);

    const cars = fleet.map((f, i) => {
      const g = new THREE.Group();
      const inner = new THREE.Group();
      inner.rotation.y = -Math.PI / 2; // profile x points along travel direction
      g.add(inner);
      const isVan = f.type === "van";
      const paint = mat(COLORS[f.color], 0.45);
      add(extrude(isVan ? van : sedan, 0.44, 0.04), paint, 0, 0, 0, inner);
      add(extrude(isVan ? vanCabin : cabin, 0.4, 0.025), mat(0x2b3642, 0.25), 0, 0, 0, inner);
      block(isVan ? 0.92 : 0.3, 0.05, 0.42, COLORS[f.color], isVan ? -0.14 : -0.08, isVan ? 0.71 : 0.62, 0, 0.02, inner);
      for (const x of [-0.4, 0.4]) for (const z of [-0.24, 0.24]) add(wheel, mat(0x1b222b, 0.6), x, 0.13, z, inner);
      g.scale.setScalar(1.05);
      g.traverse((o) => (o.userData.car = i));
      scene.add(g);

      const pts = ROUTES[i].getSpacedPoints(240).map((p) => new THREE.Vector3(p.x, 0.05, p.z));
      const route = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, -1), true), 320, 0.055, 6, true),
        new THREE.MeshBasicMaterial({ color: COLORS[f.color] })
      );
      scene.add(route);
      const halo = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: COLORS[f.color], transparent: true, depthWrite: false }));
      halo.rotation.x = -Math.PI / 2;
      scene.add(halo);
      return { g, route, halo, t: START[i] };
    });

    let yaw = 0.5, yawTarget = 0.5, down = null, moved = 0, dist = 30;
    const focus = new THREE.Vector3();
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3();
    const onDown = (e) => ((down = e.clientX), (moved = 0));
    const onMove = (e) => {
      if (down === null) return;
      yawTarget = Math.max(-0.4, Math.min(1.4, yawTarget - (e.clientX - down) * 0.005));
      moved += Math.abs(e.clientX - down);
      down = e.clientX;
    };
    const onUp = (e) => {
      if (down !== null && moved < 6) {
        const r = el.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        const hit = ray.intersectObjects(cars.map((c) => c.g), true)[0];
        if (hit) pick.current(hit.object.userData.car);
      }
      down = null;
    };
    const cancel = () => (down = null);
    const events = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: cancel, pointerleave: cancel };
    Object.entries(events).forEach(([n, f]) => el.addEventListener(n, f));

    let w = 1, h = 1;
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      dist = Math.max(28, 36 / camera.aspect);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true, raf, last = performance.now(), time = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      if (!visible) return;
      if (!still) time += dt;
      const intro = still ? 1 : 1 - Math.pow(1 - Math.min(time / 2.2, 1), 3);

      cars.forEach((c, i) => {
        if (!still) c.t = (c.t + dt * 0.55 / ROUTES[i].getLength()) % 1;
        const p = ROUTES[i].getPointAt(c.t), tg = ROUTES[i].getTangentAt(c.t);
        c.g.position.set(p.x, 0.01, p.z);
        c.g.rotation.y = Math.atan2(tg.x, tg.z);
        const on = i === sel.current;
        c.route.visible = on;
        c.halo.position.set(p.x, 0.07, p.z);
        const k = (time * 0.6) % 1;
        c.halo.scale.setScalar(on ? 0.8 + k * 0.9 : 0.75);
        c.halo.material.opacity = on ? 0.4 * (1 - k) : 0.16;
      });

      const chosen = cars[sel.current].g.position;
      focus.lerp(tmp.set(chosen.x * 0.3, 0, chosen.z * 0.3), still ? 1 : 0.03);
      yaw += (yawTarget - yaw) * 0.08;
      const a = yaw + (1 - intro) * 0.9, d = dist * (1.35 - intro * 0.35);
      camera.position.set(focus.x + Math.sin(a) * d * 0.62, d * 0.72, focus.z + Math.cos(a) * d * 0.62);
      camera.lookAt(focus);
      renderer.render(scene, camera);

      if (label.current) {
        tmp.copy(chosen).setY(1.15).project(camera);
        label.current.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%,-100%)`;
        label.current.style.opacity = 1;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      Object.entries(events).forEach(([n, f]) => el.removeEventListener(n, f));
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [fleet]);

  const car = fleet[selected];
  return (
    <div className="map" ref={host} role="img" aria-label={`نقشه‌ی سه‌بعدی نمایشی؛ ${car.name} انتخاب شده است`}>
      <div className="pin" ref={label} style={{ "--c": `var(--${car.color})` }}><i />{car.name}</div>
      <span className="nogl">مرورگر شما نقشه‌ی سه‌بعدی را پشتیبانی نمی‌کند.</span>
    </div>
  );
}
