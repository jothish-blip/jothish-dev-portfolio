import * as T from "three";

// Keep illuminated displays and indicators intact. Outline only the chassis
// and other solid parts, inheriting their transforms throughout the replay.
export function createBlueprint(root: T.Group, color: T.Color) {
  const tint = color.clone().lerp(new T.Color(0x87deff), 0.52);
  const stroke = new T.LineBasicMaterial({
    color: tint,
    transparent: true,
    opacity: 0.47,
    depthWrite: false,
  });
  const sweep = { value: 1 };
  const shell = new T.ShaderMaterial({
    uniforms: { tint: { value: tint }, sweep },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying float rim;
      varying float level;
      void main() {
        rim = pow(1.0 - abs(normalize(normalMatrix * normal).z), 2.0);
        level = (modelMatrix * vec4(position,1.)).y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      uniform float sweep;
      varying float rim;
      varying float level;
      void main() {
        float beam = 1. - smoothstep(.0,.14,abs(level - (sweep * 7. - 3.)));
        float bands = .5 + .5*cos(level * 95.);
        gl_FragColor = vec4(mix(vec3(.005,.023,.065), tint, .24*rim + .045*bands + .7*beam), .23 + .25*rim + .38*beam);
        #include <colorspace_fragment>
      }`,
  });
  const parts: T.Mesh<T.BufferGeometry, T.Material>[] = [];
  root.traverse((node) => {
    if (
      node instanceof T.Mesh &&
      node.material instanceof T.MeshStandardMaterial
    )
      parts.push(node);
  });
  const layers = parts.map((mesh) => {
    const edges = new T.LineSegments(
      new T.EdgesGeometry(mesh.geometry, 32),
      stroke,
    );
    edges.renderOrder = 2;
    mesh.add(edges);
    return { mesh, edges, original: mesh.material };
  });
  function set(enabled: boolean) {
    for (const { mesh, edges, original } of layers) {
      mesh.material = enabled ? shell : original;
      edges.visible = enabled;
    }
  }
  return {
    set,
    sweep,
    dispose() {
      set(false);
      for (const { edges } of layers) {
        edges.removeFromParent();
        edges.geometry.dispose();
      }
      shell.dispose();
      stroke.dispose();
    },
  };
}
