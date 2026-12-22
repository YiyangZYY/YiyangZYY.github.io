import { Section } from "@/components/blocks";

/** Sources of the home page animation. The licences ask for these lines, so keep them. */
export function Credits() {
  return (
    <main className="wrap single">
      <h1>Credits for the animation</h1>
      <Section title="Movement">
        <p>
          The dance was performed by a person and recorded in the{" "}
          <a href="http://mocap.cs.cmu.edu">CMU motion capture database</a>, created with funding from NSF EIA-0196217.
        </p>
      </Section>
      <Section title="Robot">
        <p>
          The robot model is recoloured and used under a <a href="./dancer/LICENSE.txt">BSD licence</a>.
        </p>
      </Section>
      <Section title="Person">
        <p>
          The body comes from <a href="https://github.com/makehumancommunity/makehuman">MakeHuman</a> (CC0) and the
          glasses from <a href="https://poly.pizza/m/1TJPsi4VIT">iPoly3D</a> (CC0). The watch is{" "}
          <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ChronographWatch">
            Chronograph Watch
          </a>{" "}
          by Eric Chadwick, © 2025 Darmstadt Graphics Group, simplified and recoloured (
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
        </p>
      </Section>
    </main>
  );
}
