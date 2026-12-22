/*
Loads the models and the recorded dance from public/dancer.
*/

import type { Object3D } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { parsePersonData, type PersonData } from "@/modules/person";
import type { Dance } from "@/modules/robot";

export interface DancerAssets {
  dance: Dance;
  robotModel: Object3D;
  gearModel: Object3D;
  person: PersonData;
}

/** @param baseUrl folder of the files, with a slash at its end */
export async function loadAssets(baseUrl: string): Promise<DancerAssets> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [danceResponse, personResponse, robot, gear] = await Promise.all([
    fetchFile(`${baseUrl}motion.json`),
    fetchFile(`${baseUrl}person.bin`),
    loader.loadAsync(`${baseUrl}robot.glb`),
    loader.loadAsync(`${baseUrl}gear.glb`)
  ]);

  return {
    dance: (await danceResponse.json()) as Dance,
    robotModel: robot.scene,
    gearModel: gear.scene,
    person: parsePersonData(await personResponse.arrayBuffer())
  };
}

async function fetchFile(url: string): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unable to load ${url}, status code ${response.status}`);
  return response;
}
