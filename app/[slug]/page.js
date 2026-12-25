import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE, PAGES, CAST, THEATERS, UPDATED } from "../../lib/data";
import { IMG } from "../../lib/img";
import { meta, Ld } from "../../lib/seo";
import f1 from "../../public/images/fan-made-beekeeper-2-poster-1.jpg";
import f2 from "../../public/images/fan-made-beekeeper-2-poster-2.jpg";
import f3 from "../../public/images/fan-made-beekeeper-2-poster-3.jpg";
import f4 from "../../public/images/fan-made-beekeeper-2-poster-4.jpg";
import f5 from "../../public/images/fan-made-beekeeper-2-poster-5.jpg";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((slug) => ({ slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = PAGES[slug];
  return p ? meta(p.title, p.description, `/${slug}`) : {};
}

export default async function Page({ params }) {
  const { slug } = await params;
  const p = PAGES[slug];
  if (!p) notFound();
  const [src, alt, note] = IMG[p.img];
  return (
    <div className="wrap">
      <article>
        <p><Link href="/">Home</Link> / {p.nav}</p>
        <h1>{p.h1}</h1>
        <p><time dateTime={UPDATED}>Updated December 25, 2026</time></p>
        <figure><Image src={src} alt={alt} priority sizes="(max-width:460px) 100vw, 420px" /><figcaption>{note}</figcaption></figure>
        {p.sections.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}
        {p.extra === "cast" && <ul className="list">{CAST.map(([n, r]) => <li key={n}><h3>{n}</h3>{r}</li>)}</ul>}
        {p.extra === "theaters" && <ul className="list">{THEATERS.map(([n, a, u]) => <li key={n}><h3><a href={u} rel="noopener" target="_blank">{n}</a></h3>{a}</li>)}</ul>}
        {p.extra === "posters" && (
          <div className="posters">{[f1, f2, f3, f4, f5].map((f, i) => (
            <figure key={i}><Image src={f} alt={`Fan-made Beekeeper 2 poster ${i + 1}, not official`} sizes="240px" /><figcaption>Fan-made poster {i + 1}</figcaption></figure>
          ))}</div>
        )}
        <h2>Read next</h2>
        <ul>{Object.entries(PAGES).filter(([s]) => s !== slug).map(([s, x]) => <li key={s}><Link href={`/${s}`}>{x.h1}</Link></li>)}</ul>
      </article>
      <Ld data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: p.nav, item: `${SITE}/${slug}` }] }} />
    </div>
  );
}
