/*
The few pieces that the pages share.
*/

import type { ReactNode } from "react";
import type { Entry, Link } from "@/data/types";

/** A part of a page under its own heading */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** Titles with their period at the right edge */
export function EntryList({ items }: { items: Entry[] }) {
  return (
    <ul className="entries">
      {items.map(item => (
        <li key={item.title}>
          <div>
            {item.url ? <a href={item.url}>{item.title}</a> : item.title}
            {item.detail && <p>{item.detail}</p>}
          </div>
          <span className="period">{item.period}</span>
        </li>
      ))}
    </ul>
  );
}

interface TopicProps {
  title: string;
  role: string;
  text: string;
  links?: Link[];
}

/** A project or research topic */
export function Topic({ title, role, text, links }: TopicProps) {
  return (
    <article>
      <h2>{title}</h2>
      <p className="muted">{role}</p>
      <p>{text}</p>
      {links && (
        <p className="inline-links">
          {links.map(l => (
            <a key={l.url} href={l.url}>
              {l.label}
            </a>
          ))}
        </p>
      )}
    </article>
  );
}
