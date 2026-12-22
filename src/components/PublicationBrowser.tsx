/*
All publications, with buttons that show one type only.
*/

import { Fragment, useState } from "react";
import { profile } from "@/data/profile";
import { changeSmoothly } from "@/utils/changeSmoothly";
import { type Publication, publications, type PubType } from "@/data/publications";

type Filter = "all" | PubType;

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "preprint", label: "Preprints" },
  { id: "journal", label: "Journals" },
  { id: "conference", label: "Conferences" }
];

function matches(publication: Publication, filter: Filter): boolean {
  return filter === "all" || publication.type === filter;
}

function Authors({ names }: { names: string }) {
  return names.split(", ").map((name, i) => (
    <Fragment key={name}>
      {i > 0 && ", "}
      <span>{name === profile.name ? <strong>{name}</strong> : name}</span>
    </Fragment>
  ));
}

function PublicationItem({ publication }: { publication: Publication }) {
  const links = [
    ...(publication.arxiv ? [{ label: "arXiv", url: `https://arxiv.org/abs/${publication.arxiv}` }] : []),
    ...(publication.links ?? [])
  ];
  return (
    <li className="pub">
      <p className="title">{publication.title}</p>
      <p className="authors">
        <Authors names={publication.authors} />
      </p>
      <p className="venue">
        <em>{publication.venue}</em>, {publication.year}
        {publication.detail && `, ${publication.detail}`}
        {publication.award && <span className="award">{publication.award}</span>}
        {links.length > 0 && (
          <span className="pub-links">
            {links.map(link => (
              <a key={link.url} href={link.url} aria-label={`${link.label}: ${publication.title}`}>
                {link.label}
              </a>
            ))}
          </span>
        )}
      </p>
    </li>
  );
}

function PublicationList({ items }: { items: Publication[] }) {
  // Stable sort keeps the order of the data file within a year.
  const sorted = [...items].sort((a, b) => b.year - a.year);
  return (
    <ul className="pubs">
      {sorted.map(publication => (
        <PublicationItem key={`${publication.type}-${publication.title}`} publication={publication} />
      ))}
    </ul>
  );
}

/** All publications, with buttons that show one type only */
export function PublicationBrowser() {
  const [filter, setFilter] = useState<Filter>("all");

  function select(id: Filter): void {
    if (id !== filter) changeSmoothly("filtering", () => setFilter(id));
  }

  return (
    <>
      <div className="filters" role="group" aria-label="Filter publications">
        {filters.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => select(id)}>
            {label} <span>{publications.filter(publication => matches(publication, id)).length}</span>
          </button>
        ))}
      </div>
      <PublicationList items={publications.filter(publication => matches(publication, filter))} />
    </>
  );
}
