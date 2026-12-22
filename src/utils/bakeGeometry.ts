import { BufferAttribute, BufferGeometry, type Mesh, Vector3 } from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Copies a mesh of a loaded model as plain floats, in its place, ready for a material of our own
 * @param creaseAngle folds sharper than this, in radians, stay sharp
 */
export function bakeGeometry(mesh: Mesh, creaseAngle: number): BufferGeometry {
  const source = mesh.geometry.getAttribute("position");
  const positions = new Float32Array(source.count * 3);
  const point = new Vector3();
  for (let i = 0; i < source.count; i++) {
    point
      .fromBufferAttribute(source, i)
      .applyMatrix4(mesh.matrixWorld)
      .toArray(positions, i * 3);
  }

  const geometry = new BufferGeometry().setIndex(mesh.geometry.index);
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  return toCreasedNormals(geometry, creaseAngle);
}
