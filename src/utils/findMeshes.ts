import { Mesh, type Object3D } from "three";

/** All meshes of a loaded model, parents before children */
export function findMeshes(model: Object3D): Mesh[] {
  const meshes: Mesh[] = [];
  model.traverse(node => {
    if (node instanceof Mesh) meshes.push(node as Mesh);
  });
  return meshes;
}
