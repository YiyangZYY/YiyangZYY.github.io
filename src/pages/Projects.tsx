import { Topic } from "@/components/blocks";
import { projects } from "@/data/profile";

export function Projects() {
  return (
    <main className="wrap single">
      <h1>Projects</h1>
      {projects.map(({ name, ...p }) => (
        <Topic key={name} title={name} {...p} />
      ))}
      <p className="credit">
        <a href="./credits.html">Credits for the home page animation</a>
      </p>
    </main>
  );
}
