import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Point = [number, number, number];
const pi = Math.PI;
const ink = "#121c2d",
  graphite = "#384659",
  ice = "#d1dcec",
  alloy = "#8899b5",
  black = "#060d1c",
  gold = "#f8ad50";

// Build static parts in local coordinates, then batch by finish for a single draw per material.
export function buildModel(lab: number, accent: string, project: string) {
  const root = new T.Group();
  const finishes = new Map<string, T.Material>();
  function part(
    g: T.Object3D,
    geometry: T.BufferGeometry,
    c: string | T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    let material: T.Material;
    if (typeof c === "string") {
      if (!finishes.has(c))
        finishes.set(
          c,
          c.startsWith("!")
            ? new T.MeshBasicMaterial({ color: c.slice(1) })
            : new T.MeshStandardMaterial({
                color: c,
                metalness: [alloy, ice, gold, graphite].includes(c)
                  ? 0.82
                  : 0.42,
                roughness: c === gold ? 0.19 : c === alloy ? 0.25 : 0.39,
              }),
        );
      material = finishes.get(c)!;
    } else material = c;
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function group(parent: T.Object3D, x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function box(
    g: T.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    return part(
      g,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  }
  function disk(
    g: T.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    return part(g, new T.CylinderGeometry(r, r, h, 48), c, x, y, z);
  }
  function line(g: T.Object3D, c: string, r: number, points: Point[]) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
    );
    return part(
      g,
      new T.TubeGeometry(curve, Math.max(10, points.length * 5), r, 8, false),
      c,
      0,
      0,
      0,
    );
  }
  function display(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    paint: (ctx: CanvasRenderingContext2D) => void,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 432;
    const ctx = canvas.getContext("2d")!;
    paint(ctx);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return part(
      g,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
      x,
      y,
      z,
    );
  }
  const glow = "!" + accent;
  // Parts move in world coordinates after batching. Keep unrelated static parts in one batch.
  const motions = new Map<T.Object3D, (node: T.Group, t: number) => void>();
  function move(object: T.Object3D, apply: (node: T.Group, t: number) => void) {
    motions.set(object, apply);
  }
  function ease(t: number, from = 0, to = 1) {
    return T.MathUtils.smootherstep(t, from, to);
  }
  function pivot(node: T.Group, center: Point, x: number, y: number) {
    node.rotation.set(x, y, 0);
    const point = new T.Vector3(...center);
    node.position.copy(point).applyEuler(node.rotation).negate().add(point);
  }
  const base = group(root, 0, 0, 0);
  const darkMetal = "#243044";
  disk(base, black, 0, -0.36, 0, 3.51, 0.28);
  disk(base, alloy, 0, -0.26, 0, 3.65, 0.09);
  disk(base, glow, 0, -0.2, 0, 3.64, 0.05);
  disk(base, darkMetal, 0, -0.1, 0, 3.71, 0.17);
  disk(base, ink, 0, 0.018, 0, 3.62, 0.076);
  function ring(
    radius: number,
    y: number,
    c: string,
    thickness = 0.012,
    arc = 2 * pi,
    offset = 0,
  ) {
    const rim = part(
      base,
      new T.TorusGeometry(
        radius,
        thickness,
        6,
        Math.ceil((140 * arc) / (2 * pi)),
        arc,
      ),
      c,
      0,
      y,
      0,
    );
    rim.rotation.set(-pi / 2, 0, offset);
  }
  ring(3.58, 0.058, alloy, 0.023);
  ring(3.28, 0.058, graphite);
  ring(3.06, 0.056, graphite, 0.006);
  for (let i = 0; i < 120; i++) {
    const angle = (i * pi) / 60;
    const tick = box(
      base,
      i % 10 === 0 ? glow : alloy,
      3.43 * Math.sin(angle),
      0.062,
      3.43 * Math.cos(angle),
      i % 10 === 0 ? 0.039 : 0.019,
      0.01,
      i % 10 === 0 ? 0.21 : 0.081,
    );
    tick.rotation.y = angle;
  }
  for (let i = 0; i < 4; i++) {
    ring(3.71, -0.101, glow, 0.018, 0.56, (i * pi) / 2 + 0.38);
    ring(3.83, -0.38, glow, 0.009, 1.14, (i * pi) / 2 + 0.22);
  }
  // A radial contact shadow keeps hardware grounded even when the camera is overhead.
  function pool(
    x: number,
    z: number,
    w: number,
    d: number,
    color: string,
    strength: number,
    y = 0.069,
  ) {
    const geo = new T.PlaneGeometry(w, d);
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        tint: { value: new T.Color(color) },
        strength: { value: strength },
      },
      vertexShader:
        "varying vec2 coord; void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 coord;uniform vec3 tint;uniform float strength;
       void main(){float a=1.-smoothstep(.08,.5,length(coord-.5));gl_FragColor=vec4(tint,strength*a);
       #include <colorspace_fragment>
       }`,
    });
    part(root, geo, material, x, y, z).rotation.x = -pi / 2;
  }
  pool(0, 0, 7.4, 5.6, black, 0.92);
  pool(0, 0, 10, 9, accent, 0.22, -0.56);
  function bolts(g: T.Group, x: number, y: number, z: number) {
    disk(g, alloy, x, y, z, 0.075, 0.035);
    box(g, black, x, y + 0.019, z, 0.087, 0.006, 0.015).rotation.y = 0.7;
  }
  function chip(g: T.Group, x: number, y: number, z: number, size: number) {
    box(g, black, x, y, z, size, 0.11, size, 0.035);
    box(g, graphite, x, y + 0.06, z, size * 0.79, 0.018, size * 0.79);
    for (let i = -3; i <= 3; i++)
      for (const sign of [-1, 1]) {
        box(
          g,
          gold,
          x + sign * size * 0.55,
          y - 0.023,
          z + i * size * 0.115,
          0.12,
          0.025,
          size * 0.065,
        );
        box(
          g,
          gold,
          x + i * size * 0.115,
          y - 0.023,
          z + sign * size * 0.55,
          size * 0.065,
          0.025,
          0.12,
        );
      }
  }
  function keyboard(g: T.Group, y: number, z: number) {
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 12; i++) {
        if (j === 4 && i > 3 && i < 8) continue;
        const space = j === 4 && i === 3;
        box(
          g,
          i === 11 && j === 2 ? glow : ink,
          (i - 5.5) * 0.178 + (space ? 0.356 : 0),
          y,
          z + j * 0.147,
          space ? 0.86 : 0.156,
          0.04,
          0.126,
        );
      }
  }
  function screen(mode: "ubuntu" | "kali" | "audit") {
    return (c: CanvasRenderingContext2D) => {
      const ubuntu = mode === "ubuntu",
        audit = mode === "audit";
      const grad = c.createLinearGradient(0, 0, 720, 432);
      grad.addColorStop(0, ubuntu ? "#451447" : "#082445");
      grad.addColorStop(1, ubuntu ? "#fa561a" : "#070f21");
      c.fillStyle = grad;
      c.fillRect(0, 0, 768, 432);
      c.fillStyle = "#ffffff";
      c.font = "bold 44px monospace";
      c.fillText(
        audit ? "AUDIT  /  SSH" : ubuntu ? "Ubuntu" : "Kali Linux",
        44,
        78,
      );
      c.font = "30px monospace";
      c.fillStyle = ubuntu ? "#ffe6d6" : accent;
      c.fillText(
        audit ? "03 accepted    03 failed" : "10.0.2.15   /   NAT",
        44,
        136,
      );
      if (ubuntu) {
        c.strokeStyle = "white";
        c.lineWidth = 18;
        for (let i = 0; i < 3; i++) {
          const a = (i * pi * 2) / 3 + pi;
          c.beginPath();
          c.arc(576, 238, 97, a + 0.32, a + (pi * 2) / 3 - 0.32);
          c.stroke();
          c.beginPath();
          c.arc(
            576 + Math.cos(a) * 117,
            238 + Math.sin(a) * 117,
            22,
            0,
            2 * pi,
          );
          c.fill();
        }
      } else if (audit) {
        // Show the two totals in the report, without inventing a time series.
        for (let i = 0; i < 6; i++) {
          c.fillStyle = i < 3 ? "#54f0c5" : "#ff967d";
          c.fillRect(44 + i * 111 + (i >= 3 ? 18 : 0), 200, 96, 105);
        }
      } else {
        for (let i = 0; i < 24; i++) {
          c.fillStyle = i % 5 === 0 ? "#fff" : accent;
          const height =
            10 + Math.abs(Math.sin(i * 0.55) * Math.sin(i * 0.21)) * 142;
          c.fillRect(44 + i * 28, 270 - height / 2, 7, height);
        }
      }
      c.font = "bold 24px monospace";
      c.fillStyle = "white";
      c.fillText(
        audit
          ? "auditd    /    4 rules    /    6 services"
          : ubuntu
            ? "VM  01"
            : "VM  02",
        44,
        392,
      );
    };
  }
  if (project !== "linux-server-hardening") {
    // Case instruments share the turntable and finishes with the server labs.
    const ok = "!#66ffcc",
      warn = "!#ff795e";
    function panel(
      g: T.Group,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      label: string,
      sub: string,
    ) {
      box(g, alloy, x, y, z - 0.09, w + 0.14, h + 0.14, 0.14, 0.05);
      display(g, x, y, z, w, h, (c) => {
        c.fillStyle = black;
        c.fillRect(0, 0, 768, 432);
        c.fillStyle = accent;
        c.fillRect(0, 0, 15, 432);
        c.font = "bold 74px monospace";
        c.fillText(sub, 48, 119, 665);
        c.fillStyle = "#eaf6ff";
        c.font = "bold 143px monospace";
        c.fillText(label, 44, 310, 675);
        for (let i = 0; i < 28; i++) {
          c.fillStyle = i % 6 === 0 ? accent : graphite;
          c.fillRect(46 + i * 24, 370, 18, 19);
        }
      });
    }
    function deck(w: number, d: number) {
      box(root, graphite, 0, 0.24, 0, w, 0.34, d, 0.13);
      box(root, glow, 0, 0.405, 0, w - 0.24, 0.04, d - 0.24, 0.02);
      box(root, ink, 0, 0.48, 0, w - 0.14, 0.13, d - 0.14, 0.055);
      for (const side of [-1, 1])
        for (const end of [-1, 1])
          bolts(root, side * (w / 2 - 0.32), 0.55, end * (d / 2 - 0.32));
      for (let i = -8; i <= 8; i++)
        box(
          root,
          i % 4 ? black : glow,
          i * 0.19,
          0.24,
          d / 2,
          0.11,
          0.055,
          0.015,
        );
    }
    if (project === "03") {
      // The firewall moves into the path as traffic is contained.
      for (const side of [-1, 1]) {
        const x = 2.19 * side;
        disk(root, graphite, x, 0.23, 0, 1.02, 0.31);
        disk(root, glow, x, 0.4, 0, 0.9, 0.05);
        if (side < 0) {
          for (let j = 0; j < 4; j++) {
            disk(root, alloy, x, 0.6 + j * 0.41, 0, 0.74, 0.33);
            disk(root, black, x, 0.79 + j * 0.41, 0, 0.65, 0.07);
            disk(root, warn, x, 0.81 + j * 0.41, 0, 0.67, 0.03);
          }
          panel(root, x, 1.1, 0.8, 1.14, 0.52, "ICMP", "INBOUND");
        } else {
          for (let j = 0; j < 5; j++) {
            const unit = group(root, x, 0.61 + j * 0.45, 0);
            box(unit, alloy, 0, 0, 0, 1.39, 0.39, 1.28, 0.08);
            box(unit, ink, 0, 0, 0.62, 1.26, 0.29, 0.09);
            for (let k = 0; k < 7; k++)
              box(
                unit,
                graphite,
                -0.52 + k * 0.114,
                0,
                0.674,
                0.065,
                0.2,
                0.015,
              );
            box(unit, ok, 0.44, 0, 0.68, 0.18, 0.065, 0.02);
            move(unit, (node, t) => {
              node.position.y = 0.12 * j * (1 - ease(t, 0.56, 1));
            });
          }
        }
      }
      const wall = group(root, 0, 0, 0);
      for (let j = 0; j < 7; j++)
        for (let k = -1; k <= 1; k++)
          box(
            wall,
            j % 2 ? graphite : alloy,
            0,
            0.38 + j * 0.37,
            k * 0.83 + ((j % 2) - 0.5) * 0.35,
            0.47,
            0.33,
            0.79,
            0.04,
          );
      panel(wall, 0, 1.23, 1.58, 1.44, 0.6, "FILTER", "FIREWALL");
      move(wall, (n, t) => {
        n.scale.y = 0.06 + 0.94 * ease(t, 0.28, 0.63);
      });
      for (let j = 0; j < 12; j++) {
        const pulse = group(
          root,
          -1.36,
          0.63 + (j % 4) * 0.38,
          (Math.floor(j / 4) - 1) * 0.49,
        );
        box(pulse, warn, 0, 0, 0, 0.32, 0.098, 0.12, 0.035);
        move(pulse, (n, t) => {
          const u = t * 3 + j * 0.37;
          n.position.x = (u % 1) * (t < 0.44 ? 2.72 : 1.02);
        });
      }
    } else if (lab === 0) {
      deck(5.2, 3.2);
      box(root, graphite, 0, 1.75, -0.26, 4.55, 2.42, 2.26, 0.17);
      box(root, black, 0, 1.74, 0.87, 4.28, 2.22, 0.15, 0.07);
      for (let i = 0; i < 3; i++) {
        const tray = group(root, 0, 2.45 - i * 0.71, 1);
        box(tray, alloy, 0, 0, -0.7, 4.03, 0.59, 1.78, 0.07);
        box(tray, ink, 0, 0, 0.2, 3.92, 0.51, 0.06, 0.03);
        for (let j = 0; j < 17; j++)
          box(
            tray,
            j === 0 ? glow : graphite,
            -1.77 + j * 0.115,
            0,
            0.24,
            0.052,
            0.33,
            0.022,
          );
        panel(
          tray,
          1.02,
          0,
          0.26,
          1.37,
          0.4,
          ["STATE", "LOGS", "SHA-256"][i],
          "0" + (i + 1) + " / CASE",
        );
        move(tray, (n, t) => {
          n.position.z = 1.62 * (1 - ease(t, i * 0.24, 0.49 + i * 0.24));
        });
      }
      for (let i = -9; i <= 9; i++)
        box(root, black, i * 0.185, 2.966, -0.29, 0.09, 0.025, 1.16);
    } else if (lab === 1) {
      for (const side of [-1, 1]) {
        const x = side * 2,
          h = side === 1 ? 2.65 : 1.92;
        disk(root, graphite, x, 0.2, 0, 1.04, 0.27);
        disk(root, glow, x, 0.35, 0, 0.88, 0.05);
        box(root, alloy, x, 0.38 + h / 2, 0, 1.34, h, 1.31, 0.12);
        box(root, ink, x, 0.38 + h / 2, 0.64, 1.22, h - 0.12, 0.12, 0.055);
        panel(
          root,
          x,
          h - 0.19,
          0.73,
          1,
          0.65,
          side === 1 ? "UBUNTU" : "KALI",
          side === 1 ? "10.10.10.10" : "10.10.10.4",
        );
        for (let j = 0; j < (side === 1 ? 7 : 4); j++) {
          box(root, graphite, x, 0.62 + j * 0.22, 0.71, 1, 0.15, 0.045);
          box(
            root,
            j % 2 ? glow : ok,
            x + 0.35,
            0.62 + j * 0.22,
            0.74,
            0.12,
            0.05,
            0.02,
          );
        }
      }
      for (let i = 0; i < 3; i++) {
        const y = 0.61 + i * 0.39;
        box(root, alloy, 0, y, 0, 2.69, 0.037, 0.06);
        const packet = group(root, -1.12, y, 0);
        box(packet, i === 1 ? warn : glow, 0, 0, 0, 0.31, 0.15, 0.18, 0.055);
        move(packet, (n, t) => {
          n.position.x =
            (i === 1 ? 1.09 : 2.21) * ease(t, i * 0.22, 0.52 + i * 0.22);
        });
      }
      for (let i = -2; i <= 2; i++)
        box(root, graphite, 0, 0.91, i * 0.29, 0.12, 1.68, 0.21, 0.04);
      panel(root, 0, 0.44, 1.35, 1.26, 0.54, "UFW", "HOST / 01");
    } else if (lab === 2) {
      deck(5.85, 3.2);
      for (const side of [-1, 1]) {
        box(root, graphite, side * 1.22, 1.65, -0.55, 0.39, 2.34, 1.07, 0.08);
        box(root, glow, side * 1.22, 1.61, 0, 0.09, 1.99, 0.03);
        const card = group(root, side * 1.89, 1.22, 1);
        box(card, ice, 0, 0, 0, 1.39, 1.84, 0.13, 0.065);
        box(card, side === 1 ? ok : warn, 0, 0.76, 0.08, 1.34, 0.14, 0.03);
        box(card, gold, -0.29, 0.28, 0.08, 0.47, 0.39, 0.06, 0.035);
        for (let j = 0; j < 4; j++)
          box(card, graphite, 0.31, 0.12 + j * 0.1, 0.08, 0.47, 0.045, 0.02);
        panel(
          card,
          0,
          -0.41,
          0.11,
          1.17,
          0.66,
          side === 1 ? "ACCEPT" : "DENY",
          side === 1 ? "VBOXUSER" : "PREAUTH",
        );
        move(card, (n, t) => {
          n.position.z =
            (side === 1 ? -1 : 1) *
            (1 - ease(t, side === 1 ? 0.43 : 0, side === 1 ? 1 : 0.51));
        });
      }
      box(root, alloy, 0, 2.82, -0.54, 2.91, 0.79, 1.18, 0.1);
      panel(root, 0, 2.82, 0.09, 2.25, 0.61, "Ed25519", "SSH / KEY");
      for (let j = 0; j < 7; j++)
        box(root, glow, 0, 0.74 + j * 0.27, -0.54, 2.1, 0.018, 0.02);
    } else if (lab === 3) {
      deck(5, 3);
      for (const side of [-1, 1])
        disk(root, alloy, side * 2.07, 1.74, -0.67, 0.07, 2.5);
      for (let i = 0; i < 3; i++) {
        const layer = group(root, 0, 2.69 - i * 0.96, 0);
        box(layer, graphite, 0, 0, 0, 4.5, 0.27, 1.9, 0.1);
        box(layer, ink, 0, 0.151, 0, 4.24, 0.055, 1.69);
        panel(
          layer,
          0,
          0,
          1,
          1.77,
          0.49,
          ["AUTH.LOG", "SSHD", "4 USERS"][i],
          ["SOURCE", "FILTER", "RESULT"][i],
        );
        for (let j = 0; j < 9; j++) {
          const noisy = j === 4;
          box(
            layer,
            noisy ? (i ? black : warn) : glow,
            (j - 4) * 0.41,
            0.21,
            0,
            0.24,
            0.08,
            0.9,
          );
          box(
            layer,
            noisy ? (i ? black : warn) : glow,
            (j - 4) * 0.41,
            0,
            0.96,
            0.19,
            0.055,
            0.022,
          );
        }
        move(layer, (n, t) => {
          n.position.y = (i - 2) * 0.62 * (1 - ease(t, 0, 0.76));
          n.position.z = 0.42 * Math.sin(pi * ease(t, i * 0.2, 0.6 + i * 0.2));
        });
      }
    } else if (lab === 4) {
      deck(5.6, 3.52);
      box(root, graphite, 0, 1.66, -0.95, 3.3, 2.22, 0.48, 0.12);
      panel(root, 0, 1.95, -0.69, 2.92, 1.29, "PID 14033", "/proc  /  PYTHON");
      for (const side of [-1, 1]) {
        const x = side * 1.74;
        disk(root, black, x, 0.71, 0.31, 0.79, 0.33);
        disk(root, alloy, x, 0.92, 0.31, 0.69, 0.12);
        disk(root, side === 1 ? ok : warn, x, 1, 0.31, 0.56, 0.08);
        disk(root, ink, x, 1.06, 0.31, 0.47, 0.1);
        chip(root, x, 1.16, 0.31, 0.62);
        panel(
          root,
          x,
          0.81,
          1.29,
          1.41,
          0.56,
          side === 1 ? "CLOSED" : ":8888",
          side === 1 ? "VERIFIED" : "TCP",
        );
        for (let j = 0; j < 4; j++)
          box(root, gold, 0.98 * side, 0.6, j * 0.19, 0.69, 0.037, 0.07);
      }
      const lever = group(root, 0, 0, 0);
      for (const z of [0.07, 0.62]) {
        disk(root, alloy, -0.56, 0.74, z, 0.16, 0.24).rotation.x = pi / 2;
        box(lever, gold, 0, 0.78, z, 1.13, 0.12, 0.18, 0.036);
      }
      box(lever, warn, 0.56, 0.87, 0.345, 0.29, 0.26, 0.91, 0.07);
      move(lever, (n, t) => {
        const a = ease(t, 0.38, 0.88) * 1.21;
        n.rotation.z = a;
        n.position.set(
          0.56 * Math.cos(a) - 0.56 + 0.78 * Math.sin(a),
          0.78 + 0.56 * Math.sin(a) - 0.78 * Math.cos(a),
          0,
        );
      });
    } else {
      deck(5.67, 3.6);
      box(root, alloy, 0, 1.88, -0.79, 5.02, 2.64, 0.38, 0.14);
      box(root, black, 0, 1.88, -0.59, 4.84, 2.46, 0.06, 0.03);
      display(root, 0, 1.88, -0.54, 4.72, 2.34, (c) => {
        c.fillStyle = ink;
        c.fillRect(0, 0, 768, 432);
        c.fillStyle = accent;
        c.font = "bold 33px monospace";
        c.fillText("INC-2026-1214-01    /    UTC", 36, 59);
        [
          "08:53:01   BASELINE",
          "08:55:44   SSH REJECTED",
          "08:57:37   KEY VERIFIED",
          "09:00      CONTAINED",
        ].forEach((v, i) => {
          c.fillStyle = i === 1 ? "#ff997a" : ice;
          c.fillText(v, 76, 148 + i * 78);
          c.fillRect(36, 126 + i * 78, 15, 15);
        });
      });
      const cursor = group(root, 0, 2.7, -0.49);
      box(cursor, glow, 0, 0, 0, 4.41, 0.024, 0.03);
      move(cursor, (n, t) => {
        n.position.y = -1.85 * ease(t, 0, 0.95);
      });
      for (let i = 0; i < 3; i++) {
        const sheet = group(root, 0, 0.63 + i * 0.09, 0.63);
        box(sheet, ice, 0, 0, 0, 2.55, 0.077, 1.42, 0.035);
        for (let j = 0; j < 6; j++)
          box(
            sheet,
            graphite,
            -0.25,
            0.044,
            j * 0.17 - 0.46,
            1.56,
            0.012,
            0.056,
          );
        move(sheet, (n, t) => {
          n.position.x = (i - 1) * 1.15 * (1 - ease(t, 0.23, 1));
        });
      }
      panel(root, 1.45, 0.74, 1.55, 1.52, 0.58, "CLOSED", "SHA-256");
    }
  } else if (lab === 0) {
    // Two VMs represented as physically separate workstations.
    for (const side of [-1, 1]) {
      const laptop = group(root, side * 1.64, 0.15, -0.08);
      laptop.rotation.y = -side * 0.24;
      const shell = side === 1 ? graphite : alloy;
      for (const edge of [-1, 1]) {
        for (let n = 0; n < 15; n++)
          box(
            laptop,
            black,
            edge * 1.2,
            0.12,
            -0.56 + n * 0.058,
            0.083,
            0.01,
            0.019,
          );
        box(laptop, black, edge * 1.324, 0.033, -0.32, 0.018, 0.06, 0.24);
        box(laptop, glow, edge * 1.333, 0.033, -0.32, 0.009, 0.017, 0.15);
      }
      pool(side * 1.56, 0.15, 4, 3, side < 0 ? "#ff661f" : accent, 0.2, 0.075);
      box(laptop, shell, 0, 0.03, 0, 2.65, 0.17, 1.79, 0.08);
      box(laptop, graphite, 0, 0.12, -0.2, 2.27, 0.015, 0.8, 0.006);
      keyboard(laptop, 0.15, -0.49);
      box(laptop, alloy, 0, 0.121, 0.53, 0.95, 0.014, 0.48, 0.006);
      box(laptop, shell, 0, 0.13, 0.53, 0.91, 0.008, 0.445);
      box(laptop, black, 0, 0.02, 0.894, 0.55, 0.032, 0.016);
      const lid = group(laptop, 0, 0.09, -0.83);
      lid.rotation.x = -0.24;
      const hinge = new T.Vector3(0, 0.09, -0.83)
        .applyAxisAngle(new T.Vector3(0, 1, 0), laptop.rotation.y)
        .add(laptop.position);
      move(lid, (node, t) => {
        const amount =
          1.7 * (1 - ease(t, side < 0 ? 0 : 0.14, side < 0 ? 0.64 : 0.78));
        const axis = new T.Vector3(1, 0, 0).applyAxisAngle(
          new T.Vector3(0, 1, 0),
          laptop.rotation.y,
        );
        node.quaternion.setFromAxisAngle(axis, amount);
        node.position
          .copy(hinge)
          .applyQuaternion(node.quaternion)
          .negate()
          .add(hinge);
      });
      box(lid, ink, 0, 0.036, 0, 2.1, 0.13, 0.13, 0.055);
      disk(lid, glow, 0, 1.744, 0.08, 0.019, 0.01).rotation.x = pi / 2;
      box(lid, shell, 0, 0.9, 0, 2.65, 1.82, 0.12, 0.06);
      box(lid, black, 0, 0.91, 0.058, 2.6, 1.77, 0.04, 0.02);
      display(
        lid,
        0,
        0.91,
        0.081,
        2.43,
        1.55,
        screen(side < 0 ? "ubuntu" : "kali"),
      );
      box(lid, glow, 0, 0.9, -0.065, 0.45, 0.05, 0.02);
      line(root, side < 0 ? "#ff7036" : glow, 0.047, [
        [2.8 * side, 0.18, 0.18],
        [3.03 * side, 0.13, 0.7],
        [2.71 * side, 0.115, 1.45],
        [0.62 * side, 0.115, 1.59],
      ]);
      box(root, alloy, 0.59 * side, 0.15, 1.59, 0.36, 0.19, 0.25, 0.035);
      box(root, gold, 0.36 * side, 0.15, 1.59, 0.15, 0.13, 0.2);
      const pulse = disk(
        root,
        side < 0 ? "!#ffbc77" : "!#dbffff",
        0,
        0.17,
        1.59,
        0.09,
        0.12,
      );
      move(pulse, (node, t) => {
        node.position.x = side * (2.45 - 1.63 * ease(t, 0.55, 1));
        node.visible = t > 0.55;
      });
      for (let i = 0; i < 4; i++)
        box(
          root,
          ink,
          side * (0.76 + i * 0.052),
          0.14,
          1.594,
          0.03,
          0.16,
          0.17,
        );
    }
  } else if (lab === 1) {
    const board = group(root, 0, 0.2, 0);
    for (const x of [-2.7, 2.7])
      for (const z of [-1.72, 1.72]) bolts(board, x, 0.11, z);
    for (const z of [-1.55, 1.55])
      for (let i = 0; i < 6; i++) chip(board, -1.65 + i * 0.52, 0.19, z, 0.27);
    box(board, "#145360", 0, 0, 0, 5.82, 0.21, 3.81, 0.09);
    for (let i = 0; i < 16; i++) {
      const z = (i - 7.5) * 0.193;
      box(
        board,
        i % 4 === 0 ? glow : gold,
        -0.45,
        0.115,
        z,
        3.95,
        0.009,
        0.021,
      );
      for (const x of [-2.51, 1.61])
        disk(board, gold, x, 0.12, z, 0.044, 0.018);
    }
    for (let i = 0; i < 4; i++) {
      const rail = group(board, 1.59 + i * 0.32, 0.46, 0);
      move(rail, (node, t) => {
        node.position.y = 0.72 * (1 - ease(t, i * 0.07, 0.48 + i * 0.07));
      });
      box(rail, black, 0, 0, 0, 0.17, 0.71, 3.17, 0.045);
      box(rail, i % 2 ? ice : glow, 0, 0.36, 0, 0.14, 0.04, 3.1);
      for (let j = 0; j < 8; j++)
        box(rail, graphite, -0.09, 0, j * 0.36 - 1.25, 0.048, 0.45, 0.27);
      disk(board, alloy, -2.22, 0.37, i * 0.78 - 1.17, 0.26, 0.52);
      disk(board, ink, -2.22, 0.64, i * 0.78 - 1.17, 0.19, 0.025);
    }
    for (let j = 0; j < 4; j++) {
      const pins = group(board, -0.46, 0, 0);
      pins.rotation.y = (j * pi) / 2;
      for (let i = 0; i < 18; i++)
        box(pins, gold, (i - 8.5) * 0.117, 0.18, 1.22, 0.067, 0.13, 0.35);
    }
    box(board, ink, -0.46, 0.32, 0, 2.4, 0.4, 2.4, 0.09);
    const cpu = group(board, 0, 0, 0);
    move(cpu, (node, t) => {
      node.position.y = 1.5 * (1 - ease(t, 0.23, 0.95));
    });
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++)
        disk(board, gold, i * 0.21 - 0.46, 0.53, j * 0.21, 0.048, 0.044);
    box(cpu, glow, -0.46, 0.54, 0, 2.17, 0.055, 2.17, 0.02);
    box(cpu, ice, -0.46, 0.68, 0, 2.03, 0.28, 2.03, 0.09);
    display(cpu, -0.46, 0.825, 0, 1.7, 1.1, (c) => {
      c.fillStyle = "#d2e1f7";
      c.fillRect(0, 0, 768, 432);
      c.fillStyle = ink;
      c.font = "bold 138px monospace";
      c.fillText("ARM64", 160, 185);
      c.font = "78px monospace";
      c.fillText("4 vCPUs", 200, 310);
    }).rotation.x = -pi / 2;
  } else if (lab === 2) {
    for (const side of [-1, 1]) {
      const badge = group(root, side * 1.33, 0.08, 0);
      badge.rotation.y = -side * 0.25;
      box(badge, graphite, 0, 0.19, 0, 2.27, 0.38, 1.14, 0.13);
      box(badge, glow, 0, 0.26, 0.57, 1.62, 0.045, 0.025);
      box(badge, black, 0, 0.38, 0, 1.99, 0.1, 0.4, 0.045);
      const card = group(badge, 0, 0, 0);
      move(card, (node, t) => {
        node.position.y =
          0.88 * (1 - ease(t, side < 0 ? 0 : 0.23, side < 0 ? 0.55 : 0.82));
      });
      for (let i = 0; i < 10; i++)
        box(
          card,
          side < 0 ? graphite : gold,
          -0.71 + i * 0.15,
          2.55,
          0.11,
          0.02 + (i % 3) * 0.013,
          0.13,
          0.018,
        );
      for (const x of [-0.83, 0.83]) bolts(badge, x, 0.39, 0.37);
      box(card, side < 0 ? ice : "#235a6b", 0, 1.68, 0, 1.89, 2.72, 0.18, 0.09);
      box(card, ink, 0, 2.84, 0.093, 0.7, 0.11, 0.02, 0.01);
      disk(card, ink, 0, 2.15, 0.101, 0.32, 0.055).rotation.x = pi / 2;
      box(card, ink, 0, 1.65, 0.111, 1.02, 0.36, 0.08, 0.04);
      display(card, 0, 1, 0.1, 1.66, 0.68, (c) => {
        c.fillStyle = side < 0 ? ink : "#55e7c7";
        c.fillRect(0, 0, 768, 432);
        c.textAlign = "center";
        c.fillStyle = side < 0 ? "white" : ink;
        c.font = "bold 120px monospace";
        c.fillText(side < 0 ? "SECOPS" : "AUDITOR", 384, 188);
        c.font = "74px monospace";
        c.fillText(side < 0 ? "READ + WRITE" : "READ ONLY", 384, 330);
      });
    }
  } else if (lab === 3) {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 5; i++)
        box(
          root,
          j % 2 === 0 ? "#ab4936" : "#cf6041",
          (i - 2) * 1.09 + (j % 2 ? 0.24 : -0.24),
          0.34 + j * 0.57,
          -0.9,
          1.045,
          0.535,
          0.78,
          0.063,
        );
    const lock = group(root, 0, 0.07, 0.57);
    const arch: Point[] = [[-0.93, 1.2, 0]];
    for (let i = 0; i <= 16; i++)
      arch.push([
        -0.93 * Math.cos((i * pi) / 16),
        2.03 + 0.93 * Math.sin((i * pi) / 16),
        0,
      ]);
    arch.push([0.93, 1.2, 0]);
    const shackle = line(lock, ice, 0.19, arch);
    move(shackle, (node, t) => {
      node.position.y = 1.02 * (1 - ease(t, 0.18, 0.78));
    });
    for (const x of [-0.93, 0.93])
      disk(lock, graphite, x, 1.84, 0, 0.265, 0.14);
    for (const sign of [-1, 1])
      for (let i = 0; i < 5; i++)
        box(lock, ink, sign * 1.36, 0.48 + i * 0.23, 0, 0.06, 0.06, 0.64);
    for (let i = 0; i < 10; i++)
      box(lock, glow, (i - 4.5) * 0.17, 0.365, 0.594, 0.093, 0.026, 0.012);
    box(lock, gold, 0, 0.94, 0, 2.75, 1.85, 1.05, 0.18);
    box(lock, ink, 0, 0.94, 0.53, 2.43, 1.52, 0.11, 0.055);
    disk(lock, glow, 0, 1.1, 0.595, 0.26, 0.06).rotation.x = pi / 2;
    box(lock, glow, 0, 0.77, 0.6, 0.18, 0.55, 0.05, 0.024);
  } else if (lab === 4) {
    const router = group(root, 0, 0.09, -0.32);
    box(router, darkMetal, 0, 0.38, 0, 5.15, 0.74, 2.48, 0.11);
    box(router, ink, 0, 0.44, 1.22, 4.94, 0.6, 0.15, 0.07);
    box(router, glow, 0, 0.11, 1.244, 4.64, 0.022, 0.016);
    // A cutaway of the appliance exposes its board and port controllers.
    const board = group(router, 0, 0.78, 0);
    box(board, "#086053", 0, 0, 0, 4.94, 0.083, 2.25, 0.035);
    for (let i = -10; i <= 10; i++) {
      const x = i * 0.213;
      box(board, i % 5 === 0 ? glow : gold, x, 0.048, 0, 0.014, 0.009, 1.94);
      for (const edge of [-1, 1])
        disk(board, gold, x, 0.053, edge * 0.96, 0.034, 0.015);
    }
    for (let i = -2; i <= 2; i++) {
      chip(board, i * 0.91, 0.12, 0.56, 0.41);
      disk(board, alloy, i * 0.91 - 0.29, 0.18, -0.72, 0.115, 0.28);
      disk(board, ink, i * 0.91 - 0.29, 0.33, -0.72, 0.09, 0.019);
    }
    chip(board, -1.6, 0.14, -0.28, 0.67);
    chip(board, 1.6, 0.14, -0.28, 0.67);
    box(board, black, 0, 0.15, -0.23, 1.48, 0.22, 0.97, 0.05);
    for (let j = -6; j <= 6; j++)
      box(board, alloy, j * 0.102, 0.31, -0.23, 0.051, 0.22, 0.81);
    const cover = group(router, 0, 0, 0);
    move(cover, (node, t) => {
      const k = ease(t, 0.05, 0.87);
      node.position.set(0, 1.18 * k, -0.42 * k);
    });
    box(cover, graphite, 0, 1.19, 0, 5.18, 0.55, 2.51, 0.105);
    box(cover, alloy, 0, 1.48, 0, 5.16, 0.095, 2.47, 0.045);
    box(cover, ink, 0, 1.197, 1.249, 4.91, 0.32, 0.051, 0.022);
    for (const x of [-2.37, 2.37])
      for (const z of [-1, 1]) {
        bolts(cover, x, 1.535, z);
        disk(router, alloy, x, 0.89, z, 0.044, 0.35);
      }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 15; j++)
        box(cover, ink, side * (0.78 + j * 0.093), 1.53, 0, 0.045, 0.013, 1.59);
      const aerial = group(router, side * 2.34, 0.48, -1.29);
      aerial.rotation.z = -side * 0.195;
      disk(aerial, alloy, 0, 0.36, 0, 0.158, 0.74);
      disk(aerial, ink, 0, 1.73, 0, 0.104, 2.18);
      for (let j = 0; j < 6; j++)
        disk(aerial, graphite, 0, 0.76 + j * 0.063, 0, 0.115, 0.025);
      disk(aerial, glow, 0, 2.78, 0, 0.108, 0.058);
      for (let j = 0; j < 14; j++)
        box(
          router,
          black,
          side * 2.57,
          0.38,
          -0.87 + j * 0.126,
          0.022,
          0.36,
          0.066,
        );
    }
    display(cover, 0, 1.536, 0, 1.27, 0.88, (c) => {
      c.fillStyle = ink;
      c.fillRect(0, 0, 768, 432);
      c.fillStyle = accent;
      c.font = "bold 132px monospace";
      c.textAlign = "center";
      c.fillText("LABNET", 384, 201);
      c.font = "74px monospace";
      c.fillText("10.10.10.0/24", 384, 333);
    }).rotation.x = -pi / 2;
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.567;
      box(router, alloy, x, 0.427, 1.295, 0.49, 0.37, 0.072, 0.032);
      box(router, black, x, 0.427, 1.335, 0.41, 0.308, 0.018);
      for (let pin = -3; pin <= 3; pin++)
        box(router, gold, x + pin * 0.051, 0.337, 1.346, 0.02, 0.086, 0.015);
      const led = box(
        router,
        i < 2 ? "!#ff6743" : glow,
        x,
        0.684,
        1.31,
        0.144,
        0.036,
        0.024,
      );
      move(led, (node, t) => {
        node.visible = i < 2 ? t < 0.53 : i === 6 ? t > 0.68 : i === 3;
      });
      if (i === 3 || i === 6) {
        const side = i === 3 ? -1 : 1;
        box(router, alloy, x, 0.43, 1.52, 0.367, 0.285, 0.41, 0.031);
        for (let k = 0; k < 5; k++)
          box(
            router,
            i === 3 ? glow : gold,
            x,
            0.43,
            1.74 + k * 0.052,
            0.242,
            0.223,
            0.036,
            0.014,
          );
        line(router, i === 3 ? "#1bc3e8" : "#f88d38", 0.086, [
          [x, 0.43, 1.78],
          [x, 0.32, 2.34],
          [x + side * 0.35, 0.168, 2.61],
          [side * 2.38, 0.07, 2.21],
          [side * 3, 0.073, 1],
          [side * 2.61, 0.09, -0.65],
        ]);
      }
    }
    for (const [step, label] of [
      "CUPS  ·  AVAHI",
      "SERVICES OFF",
      "HTTP 200",
    ].entries()) {
      const status = display(cover, 0, 1.19, 1.284, 1.64, 0.26, (c) => {
        c.fillStyle = black;
        c.fillRect(0, 0, 768, 432);
        c.font = "bold 100px monospace";
        c.textAlign = "center";
        c.fillStyle = ["#ff8762", "#ffdc80", "#72ffd2"][step];
        c.scale(1, 2.6);
        c.fillText(label, 384, 122);
      });
      move(status, (node, t) => {
        node.visible = step === (t < 0.53 ? 0 : t < 0.76 ? 1 : 2);
      });
    }
    for (let i = 0; i < 16; i++)
      box(
        cover,
        i % 3 ? alloy : glow,
        -2.2 + i * 0.08,
        1.192,
        1.282,
        0.04,
        0.127,
        0.014,
      );
    for (let i = 0; i < 6; i++)
      box(cover, glow, 0.91 + i * 0.25, 1.19, 1.28, 0.14, 0.04, 0.012);
  } else if (lab === 5) {
    box(root, alloy, 0, 0.16, -0.55, 1.86, 0.22, 1.22, 0.1);
    box(root, graphite, 0, 1, -0.73, 0.39, 1.87, 0.39, 0.08);
    box(root, alloy, 0, 1.86, -0.59, 5.52, 2.75, 0.25, 0.125);
    box(root, black, 0, 1.86, -0.46, 5.45, 2.69, 0.09, 0.045);
    const scan = box(root, glow, 0, 1.86, -0.39, 5.2, 0.036, 0.018);
    move(scan, (node, t) => {
      node.position.y = 1.21 - 2.42 * t;
      node.visible = t < 0.99;
    });
    for (let i = 0; i < 2; i++) {
      const x = i ? 2.63 : -2.63;
      line(root, ink, 0.053, [
        [x * 0.08, 0.36, -0.81],
        [x * 0.43, 0.18, -1.33],
        [x * 0.93, 0.14, -0.84],
        [x * 0.89, 0.14, 0.63],
        [x * 0.44, 0.17, 0.84],
      ]);
    }
    display(root, 0, 1.86, -0.412, 5.25, 2.48, screen("audit"));
    const keys = group(root, -0.53, 0.22, 1.09);
    keys.scale.setScalar(1.48);
    box(keys, alloy, 0, 0, 0, 2.34, 0.12, 0.94, 0.052);
    keyboard(keys, 0.08, -0.29);
    box(root, ice, 1.94, 0.23, 1.09, 0.64, 0.31, 1.1, 0.15);
    box(root, ink, 1.94, 0.39, 0.86, 0.07, 0.035, 0.21);
  } else {
    const drive = group(root, 0, 0.37, 0);
    box(drive, alloy, 0, 0, 0, 5.41, 0.6, 3.88, 0.19);
    box(drive, black, 0, 0.29, 0, 5.13, 0.13, 3.63, 0.065);
    for (const x of [-2.35, 2.35])
      for (const z of [-1.58, 1.58]) disk(drive, ice, x, 0.37, z, 0.098, 0.045);
    disk(drive, alloy, -0.72, 0.47, 0, 1.63, 0.23);
    disk(drive, ice, -0.72, 0.6, 0, 1.58, 0.05);
    for (let i = 0; i < 8; i++)
      part(
        drive,
        new T.TorusGeometry(0.6 + i * 0.126, 0.009, 6, 80),
        alloy,
        -0.72,
        0.63,
        0,
      ).rotation.x = pi / 2;
    disk(drive, ink, -0.72, 0.7, 0, 0.46, 0.15);
    disk(drive, alloy, -0.72, 0.8, 0, 0.31, 0.09);
    disk(drive, alloy, 1.83, 0.6, 0.85, 0.52, 0.49);
    const arm = group(drive, 0, 0, 0);
    move(arm, (node, t) => {
      pivot(node, [1.83, 1.24, 0.85], 0, -0.93 * (1 - ease(t, 0, 0.72)));
    });
    box(arm, ice, 1, 0.87, 0.23, 2.32, 0.15, 0.32, 0.075).rotation.y = -0.62;
    box(arm, gold, 0.08, 0.8, -0.426, 0.32, 0.067, 0.17, 0.032).rotation.y =
      -0.62;
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 3;
      bolts(drive, -0.72 + 0.379 * Math.sin(a), 0.78, 0.379 * Math.cos(a));
    }
    const rotor = group(drive, 0, 0, 0);
    for (let i = 0; i < 3; i++)
      box(rotor, glow, -0.72, 0.85, 0, 0.42, 0.01, 0.043).rotation.y =
        (i * pi) / 3;
    move(rotor, (node, t) =>
      pivot(node, [-0.72, 1.22, 0], 0, pi * 3 * ease(t)),
    );
    disk(drive, ink, 1.83, 0.98, 0.85, 0.24, 0.12);
    disk(drive, "#115955", 1.79, 0.6, -0.9, 0.65, 0.46);
    const check = line(drive, glow, 0.086, [
      [1.43, 0.85, -0.89],
      [1.69, 0.85, -0.65],
      [2.11, 0.85, -1.16],
    ]);
    move(check, (node, t) => {
      node.visible = t > 0.73;
    });
  }
  root.updateMatrixWorld();
  const result = new T.Group();
  const batches = new Map<T.Object3D, Map<T.Material, T.BufferGeometry[]>>();
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    let owner: T.Object3D = o;
    while (owner.parent && !motions.has(owner)) owner = owner.parent;
    if (!batches.has(owner)) batches.set(owner, new Map());
    const batch = batches.get(owner)!;
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    geo.applyMatrix4(o.matrixWorld);
    if (!batch.has(o.material)) batch.set(o.material, []);
    batch.get(o.material)!.push(geo);
  });
  const steps: ((t: number) => void)[] = [];
  batches.forEach((batch, owner) => {
    const node = new T.Group();
    result.add(node);
    const animate = motions.get(owner);
    if (animate) steps.push((t) => animate(node, t));
    batch.forEach((geos, mat) => {
      const mesh = new T.Mesh(mergeGeometries(geos), mat);
      mesh.castShadow = mesh.receiveShadow =
        mat instanceof T.MeshStandardMaterial;
      node.add(mesh);
    });
  });
  return {
    root: result,
    pose(t: number) {
      for (const step of steps) step(t);
    },
  };
}
