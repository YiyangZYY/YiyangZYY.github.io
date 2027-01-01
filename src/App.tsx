import type { ComponentType } from "react";
import { fileOf, type Page, type PageId, pages } from "@/data/pages";
import { profile } from "@/data/profile";
import { Blog } from "@/pages/Blog";
import { Credits } from "@/pages/Credits";
import { Home } from "@/pages/Home";
import { PostPage } from "@/pages/Post";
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

function hrefOf(page: Page, rootPrefix: string): string {
  return page.id === "home" ? rootPrefix : `${rootPrefix}${fileOf(page)}`;
}

/** @param pageId the page to show, which the .html file names in data-page */
export function App({ pageId, postSlug }: { pageId?: string; postSlug?: string }) {
  const isPost = pageId === "post" && Boolean(postSlug);
  const rootPrefix = isPost ? "../" : "./";
  const current = pages.find(page => page.id === (isPost ? "blog" : pageId)) ?? pages[0];
  const Content = components[current.id];

  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap">
          <a className="logo" href={rootPrefix}>
            {profile.name}
          </a>
          <nav aria-label="Main">
            {pages
              .filter(page => page.label)
              .map(page => (
                <a key={page.id} href={hrefOf(page, rootPrefix)} aria-current={page === current ? "page" : undefined}>
                  {page.label}
                </a>
              ))}
          </nav>
        </div>
      </header>
      <div id="content" tabIndex={-1}>
        {isPost && postSlug ? <PostPage slug={postSlug} /> : <Content />}
      </div>
    </>
  );
}
