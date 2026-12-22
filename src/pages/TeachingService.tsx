import { EntryList, Section } from "@/components/blocks";
import { mentoring, reviewing, service, teaching } from "@/data/profile";

export function TeachingService() {
  return (
    <main className="wrap single">
      <h1>Teaching & Service</h1>
      <Section title="Teaching">
        <p className="muted">Graduate Teaching Assistant, Nanyang Technological University</p>
        <ul>
          {teaching.map(t => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </Section>
      <Section title="Mentoring">
        <p>{mentoring}</p>
      </Section>
      <Section title="Leadership">
        <EntryList items={service} />
      </Section>
      <Section title="Peer review">
        <p>Outstanding Reviewer, IEEE Transactions on Services Computing, 2025.</p>
        <p>{reviewing}</p>
      </Section>
    </main>
  );
}
