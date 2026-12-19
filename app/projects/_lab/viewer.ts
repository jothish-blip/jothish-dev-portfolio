import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { stops as points } from "../linux-server-hardening/inspection";
import { createBlueprint } from "./blueprint";
import { buildModel } from "./models";

const pi = Math.PI;
const up = new T.Vector3(0, 1, 0);
// Small studio light map, shared across all lab scenes.
function studio() {
  const surface = document.createElement("canvas");
  surface.width = 512;
  surface.height = 256;
  const c = surface.getContext("2d")!;
  const grad = c.createLinearGradient(0, 0, 0, 256);
  ["#d0e9ff", "#455687", "#0b1328", "#4c617d", "#030816"].forEach((tone, i) =>
    grad.addColorStop(i / 4, tone),
  );
  c.fillStyle = grad;
  c.fillRect(0, 0, 512, 256);
  for (const x of [20, 120, 160, 300, 438]) {
    c.fillStyle = x === 120 ? "#83ebff" : "white";
    c.fillRect(x, 30, x === 300 ? 86 : 22, 105);
  }
  c.fillStyle = "#fff";
  c.fillRect(0, 153, 512, 9);
  const env = new T.CanvasTexture(surface);
  env.mapping = T.EquirectangularReflectionMapping;
  env.colorSpace = T.SRGBColorSpace;
  return env;
}

export function createViewer(
  canvas: HTMLCanvasElement,
  onProgress: (t: number) => void,
  pins: HTMLElement,
  stops: typeof points,
  project: string,
) {
  const instrument = project !== "linux-server-hardening";
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  scene.environment = studio();
  scene.environmentIntensity = 1.35;
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 60);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = 0.1;
  controls.maxPolarAngle = pi * 0.49;
  controls.rotateSpeed = 0.65;
  const key = new T.DirectionalLight(0xfff6e5, 2.25);
  key.position.set(3, 7, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -4.6,
    right: 4.6,
    bottom: -4.6,
    top: 4.6,
    near: 0.2,
    far: 18,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.015;
  key.shadow.bias = -0.00018;
  const rim = new T.DirectionalLight(0x65caff, 3.9);
  rim.position.set(-4, 3, -5);
  const edge = new T.PointLight(0x68dfff, 13, 8);
  edge.position.set(0, 1.4, 2.9);
  scene.add(key, rim, edge, new T.HemisphereLight(0xdceaff, 0x8693dd, 0.71));
  let model: ReturnType<typeof buildModel> | undefined,
    lab = 0,
    frame = 0,
    visible = true,
    disposed = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let progress = 1;
  const projected = new T.Vector3();
  function draw() {
    if (!visible || !model || disposed) return;
    renderer.render(scene, camera);
    // Reproject only when drawing a frame. Never poll for screen coordinates.
    pins.style.visibility = progress >= 0.995 ? "visible" : "hidden";
    if (progress < 0.995) return;
    stops[lab].forEach(({ point }, index) => {
      const pin = pins.children[index] as HTMLElement;
      if (!pin) return;
      projected.set(...point).project(camera);
      pin.style.left = (1 + projected.x) * 50 + "%";
      pin.style.top = (1 - projected.y) * 50 + "%";
      pin.hidden = Math.abs(projected.x) > 0.92 || Math.abs(projected.y) > 0.87;
    });
  }
  function invalidate() {
    if (!frame && visible && !disposed)
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
  }
  function reset() {
    const elevation = instrument
      ? 0.46
      : [0.51, 0.73, 0.39, 0.39, 0.46, 0.36, 0.86][lab];
    const azimuth = instrument
      ? 0.29
      : [0.34, -0.5, 0.42, -0.45, 0.42, -0.38, 0.59][lab];
    controls.target.set(
      0,
      instrument ? 1.02 : [0.43, 0.37, 0.96, 0.98, 0.85, 1.1, 0.24][lab],
      0,
    );
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    camera.position
      .setFromSphericalCoords(12.95, pi / 2 - elevation, azimuth)
      .add(controls.target);
    controls.update();
    invalidate();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov =
      (2 * Math.atan(Math.max(0.35 / camera.aspect, 0.293)) * 180) / pi;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    invalidate();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  let pendingShadow = false;
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (pendingShadow) {
      renderer.shadowMap.needsUpdate = true;
      pendingShadow = false;
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
    else {
      const playing = pendingShadow;
      stop();
      if (playing) pose(1);
    }
  });
  observer.observe(canvas);
  controls.addEventListener("change", invalidate);
  controls.addEventListener("start", () => {
    const playing = pendingShadow;
    stop();
    if (playing) pose(1);
    invalidate();
  });
  let blueprint: ReturnType<typeof createBlueprint> | undefined;
  let scanning = false;
  function setBlueprint(value: boolean) {
    scanning = value;
    if (!model) return;
    if (value) blueprint ??= createBlueprint(model.root, edge.color);
    if (blueprint) {
      blueprint.sweep.value = progress;
      blueprint.set(value);
    }
    invalidate();
  }
  function clear() {
    blueprint?.dispose();
    blueprint = undefined;
    stop();
    if (!model) return;
    scene.remove(model.root);
    const materials = new Set<T.Material>();
    model.root.traverse((mesh) => {
      if (mesh instanceof T.Mesh) {
        mesh.geometry.dispose();
        materials.add(mesh.material);
      }
    });
    for (const mat of materials) {
      if (mat instanceof T.MeshBasicMaterial) mat.map?.dispose();
      mat.dispose();
    }
    model = undefined;
  }
  function pose(t: number) {
    progress = t;
    model?.pose(t);
    if (blueprint) blueprint.sweep.value = t;
    onProgress(t);
  }
  function play(orbit: boolean) {
    stop();
    if (!visible || (orbit && reduced.matches)) {
      pose(1);
      renderer.shadowMap.needsUpdate = true;
      draw();
      return;
    }
    renderer.shadowMap.needsUpdate = true;
    const end = camera.position.clone().sub(controls.target);
    let start: number | undefined;
    let last = -Infinity;
    function step(now: number) {
      start ??= now;
      const progress = Math.min(
        1,
        Math.max(0, (now - start) / (orbit ? 2300 : 3900)),
      );
      if (progress < 1 && now - last < 1000 / 32) {
        frame = requestAnimationFrame(step);
        return;
      }
      last = now;
      pose(progress);
      if (orbit) {
        camera.position
          .copy(end)
          .applyAxisAngle(up, -0.78 * (1 - progress) ** 3)
          .add(controls.target);
        camera.lookAt(controls.target);
      }
      // Update depth only at the ends of a replay, instead of every frame.
      pendingShadow = progress < 1;
      if (!pendingShadow) renderer.shadowMap.needsUpdate = true;
      draw();
      frame = progress < 1 ? requestAnimationFrame(step) : 0;
    }
    frame = requestAnimationFrame(step);
  }
  resize();
  return {
    setBlueprint,
    show(index: number, accent: string) {
      clear();
      lab = index;
      model = buildModel(lab, accent, project);
      edge.color.set(accent);
      scene.add(model.root);
      if (scanning) setBlueprint(true);
      renderer.shadowMap.needsUpdate = true;
      reset();
      play(true);
    },
    replay() {
      play(false);
    },
    seek(t: number) {
      stop();
      pose(t);
      renderer.shadowMap.needsUpdate = true;
      invalidate();
    },
    inspect(index: number) {
      stop();
      pose(1);
      const { point, pitch } = stops[lab][index];
      const from = camera.position.clone().sub(controls.target);
      const fromTarget = controls.target.clone();
      const fromZoom = camera.zoom;
      const toTarget = new T.Vector3(...point);
      const azimuth = Math.atan2(from.x, from.z);
      const turn =
        T.MathUtils.euclideanModulo(0.18 * point[0] - azimuth + pi, 2 * pi) -
        pi;
      const start = performance.now();
      renderer.shadowMap.needsUpdate = true;
      function focus(now: number) {
        const k = reduced.matches
          ? 1
          : T.MathUtils.smootherstep(now - start, 0, 710);
        controls.target.lerpVectors(fromTarget, toTarget, k);
        const angle = T.MathUtils.lerp(
          Math.acos(from.y / from.length()),
          pi / 2 - pitch,
          k,
        );
        camera.position
          .setFromSphericalCoords(from.length(), angle, azimuth + turn * k)
          .add(controls.target);
        camera.zoom = T.MathUtils.lerp(fromZoom, 1.82, k);
        camera.updateProjectionMatrix();
        camera.lookAt(controls.target);
        draw();
        frame = k < 1 ? requestAnimationFrame(focus) : 0;
      }
      frame = requestAnimationFrame(focus);
    },
    zoom(delta: number) {
      stop();
      camera.zoom = T.MathUtils.clamp(camera.zoom + delta, 0.75, 2.45);
      camera.updateProjectionMatrix();
      invalidate();
    },
    rotate(delta: number) {
      stop();
      camera.position
        .sub(controls.target)
        .applyAxisAngle(up, delta)
        .add(controls.target);
      controls.update();
      invalidate();
    },
    reset() {
      stop();
      pose(1);
      renderer.shadowMap.needsUpdate = true;
      reset();
    },
    dispose() {
      disposed = true;
      resizeObserver.disconnect();
      observer.disconnect();
      controls.dispose();
      clear();
      scene.environment?.dispose();
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}
