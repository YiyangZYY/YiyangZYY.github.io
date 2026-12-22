import { EntryList, Section, Topic } from "@/components/blocks";
import { funding, research } from "@/data/profile";

export function Research() {
  return (
    <main className="wrap single">
      <h1>Research</h1>
      {research.map(r => (
        <Topic key={r.title} {...r} />
      ))}
      <Section title="Funded projects">
        <EntryList items={funding} />
      </Section>
    </main>
  );
}
