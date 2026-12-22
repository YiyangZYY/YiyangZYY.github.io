import { PublicationBrowser } from "@/components/PublicationBrowser";
import { EntryList, Section } from "@/components/blocks";
import { patents } from "@/data/publications";

export function Publications() {
  return (
    <main className="wrap single">
      <h1>Publications</h1>
      <PublicationBrowser />
      <Section title="Patents (China)">
        <EntryList items={patents} />
      </Section>
    </main>
  );
}
