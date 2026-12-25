import { SITE, PAGES, UPDATED } from "../lib/data";
export default function sitemap() {
  return ["", ...Object.keys(PAGES)].map((s) => ({ url: `${SITE}/${s}`, lastModified: UPDATED }));
}
