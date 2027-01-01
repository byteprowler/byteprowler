import {
  BufferGeometry, CatmullRomCurve3, DoubleSide, ExtrudeGeometry,
  Float32BufferAttribute, Mesh, MeshStandardMaterial, Path, Shape, Vector3,
} from "three";

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

function practice() {
  const outline = new Shape();
  outline.moveTo(-1.27, -1.04);
  outline.lineTo(-1.27, .88);
  outline.lineTo(.73, 1.18);
  outline.lineTo(1.25, .67);
  outline.lineTo(1.12, -.96);
  outline.lineTo(.37, -.79);
  outline.lineTo(.29, -1.1);
  outline.closePath();

  const window = new Path();
  window.moveTo(-.77, -.51);
  window.lineTo(.64, -.44);
  window.lineTo(.71, .52);
  window.lineTo(.44, .67);
  window.lineTo(-.77, .49);
  window.closePath();
  outline.holes.push(window);
  const geometry = new ExtrudeGeometry(outline, {
    depth: .43, bevelEnabled: true, bevelThickness: .07, bevelSize: .065, bevelSegments: 2, steps: 1,
  });
  geometry.translate(0, 0, -.215);
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ color: "#2945b3", roughness: .65 }));
  mesh.position.set(-1.27, .36, -.1);
  mesh.rotation.set(.1, -.36, -.14);
  return mesh;
}

function journey() {
  const curve = new CatmullRomCurve3([
    v(-.95, -.64, .37), v(-.62, .17, .28), v(-.32, .83, -.32),
    v(.27, 1.14, -.39), v(.95, .73, -.15), v(1.08, .03, .29), v(.79, -.76, .62),
  ]);
  const coordinates: number[] = [];
  const indices: number[] = [];
  const sectionCount = 44;
  const up = v(0, 0, 1);
  for (let i = 0; i <= sectionCount; i++) {
    const t = i / sectionCount;
    const spine = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const widthAxis = up.clone().cross(tangent).normalize()
      .applyAxisAngle(tangent, -.78 + t * 1.7);
    const normal = tangent.clone().cross(widthAxis).normalize();
    const width = .29 + .15 * Math.sin(t * Math.PI);
    for (const [across, thickness] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      coordinates.push(...spine.clone().addScaledVector(widthAxis, across * width)
        .addScaledVector(normal, thickness * .075).toArray());
    }
    if (i) {
      const end = i * 4;
      for (let j = 0; j < 4; j++) {
        const a = end - 4 + j;
        const b = end - 4 + (j + 1) % 4;
        indices.push(a, b, a + 4, b, b + 4, a + 4);
      }
    }
  }
  const end = sectionCount * 4;
  indices.push(0, 2, 1, 0, 3, 2, end, end + 1, end + 2, end, end + 2, end + 3);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(coordinates, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, new MeshStandardMaterial({
    color: "#b85942", roughness: .53, metalness: .05, side: DoubleSide,
  }));
  mesh.position.set(1.03, .52, .13);
  mesh.rotation.set(.12, -.2, -.38);
  return mesh;
}

function interests() {
  const rim = [
    v(-1.5, -.02, -.24), v(-.94, .17, -.64), v(-.14, .15, -.46),
    v(.62, -.17, -.53), v(1.45, .3, -.4), v(1.32, -.22, .35),
    v(.18, -.39, .57), v(-.52, -.29, .38), v(-1.33, -.33, .16),
  ];
  const ridge = [v(-.91, .63, -.07), v(-.23, .35, .09), v(.62, .54, .02)];
  const base = v(-.1, -.52, -.05);
  const coordinates: number[] = [];
  function face(a: Vector3, b: Vector3, c: Vector3) {
    coordinates.push(...a.toArray(), ...b.toArray(), ...c.toArray());
  }
  for (let i = 0; i < rim.length; i++) {
    const peak = ridge[Math.floor(i / 3)];
    const next = (i + 1) % rim.length;
    face(rim[i], peak, rim[next]);
    face(rim[i], rim[next], base);
    if (i % 3 === 2) face(rim[next], peak, ridge[(Math.floor(i / 3) + 1) % 3]);
  }
  face(ridge[0], ridge[1], ridge[2]);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(coordinates, 3));
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, new MeshStandardMaterial({
    color: "#c8ce50", roughness: .48, flatShading: true, side: DoubleSide,
  }));
  mesh.position.set(.39, -1.08, .6);
  mesh.rotation.set(.23, -.23, .04);
  return mesh;
}

export function createIdentityForms() {
  return [practice(), journey(), interests()];
}
