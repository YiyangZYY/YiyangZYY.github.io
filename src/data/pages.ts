/*
The pages of the site, in the order of the menu.

There is one index.html, a template. vite.config.ts makes an .html file for every
page of this list from it, so each page keeps its own address, title and description.
To add a page, add it here and give it a component in App.tsx.
*/

interface PageInfo {
  id: string;
  /** Name in the menu; a page without it is left out of the menu */
  label?: string;
  /** For the browser tab, search engines and shared links */
  title: string;
  description: string;
}

const list = [
  {
    id: "home",
    label: "Home",
    title: "Yiyang Zhu | NTU Singapore",
    description:
      "Yiyang Zhu is a Ph.D. student at Nanyang Technological University working on physical AI and immersive communication."
  },
  {
    id: "research",
    label: "Research",
    title: "Research | Yiyang Zhu",
    description:
      "Research by Yiyang Zhu on physical AI, radio-field reasoning, quantum-native receivers, immersive communication and multi-agent reinforcement learning."
  },
  {
    id: "publications",
    label: "Publications",
    title: "Publications | Yiyang Zhu",
    description: "Preprints, journal articles, conference papers and patents by Yiyang Zhu."
  },
  {
    id: "projects",
    label: "Projects",
    title: "Projects | Yiyang Zhu",
    description: "Open-source projects by Yiyang Zhu: RadioVISTA, sionna-rs, EnvForIO and MPE2."
  },
  {
    id: "teaching-service",
    label: "Teaching & Service",
    title: "Teaching & Service | Yiyang Zhu",
    description: "Teaching, mentoring, leadership and peer review by Yiyang Zhu."
  },
  {
    id: "blog",
    label: "Blog",
    title: "Blog | Yiyang Zhu",
    description: "Blog posts by Yiyang Zhu."
  },
  {
    id: "credits",
    title: "Credits | Yiyang Zhu",
    description: "Sources and licences of the animation on the home page of Yiyang Zhu."
  }
] as const satisfies PageInfo[];

export type PageId = (typeof list)[number]["id"];

export interface Page extends PageInfo {
  id: PageId;
}

export const pages: readonly Page[] = list;

/** Name of the page's .html file */
export function fileOf(page: Page): string {
  return page.id === "home" ? "index.html" : `${page.id}.html`;
}
