import type { ComponentType } from "react";
import { fileOf, type Page, type PageId, pages } from "@/data/pages";
import { profile } from "@/data/profile";
import { Blog } from "@/pages/Blog";
import { Credits } from "@/pages/Credits";
import { Home } from "@/pages/Home";
import { Projects } from "@/pages/Projects";
import { Publications } from "@/pages/Publications";
import { Research } from "@/pages/Research";
import { TeachingService } from "@/pages/TeachingService";

const components: Record<PageId, ComponentType> = {
  home: Home,
  research: Research,
  publications: Publications,
  projects: Projects,
  "teaching-service": TeachingService,
  blog: Blog,
  credits: Credits
};

function hrefOf(page: Page): string {
  return page.id === "home" ? "./" : `./${fileOf(page)}`;
}

/** @param pageId the page to show, which the .html file names in data-page */
export function App({ pageId }: { pageId?: string }) {
  const current = pages.find(page => page.id === pageId) ?? pages[0];
  const Content = components[current.id];
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap">
          <a className="logo" href="./">
            {profile.name}
          </a>
          <nav aria-label="Main">
            {pages
              .filter(page => page.label)
              .map(page => (
                <a key={page.id} href={hrefOf(page)} aria-current={page === current ? "page" : undefined}>
                  {page.label}
                </a>
              ))}
          </nav>
        </div>
      </header>
      <div id="content" tabIndex={-1}>
        <Content />
      </div>
    </>
  );
}
