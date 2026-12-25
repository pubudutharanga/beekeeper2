import Image from "next/image";
import Link from "next/link";
import { SITE, PAGES, CAST, FAQ } from "../lib/data";
import { IMG } from "../lib/img";
import { meta, Ld, Faq } from "../lib/seo";

export const metadata = meta("The Beekeeper 2 (2027): Release Date, Cast, Story & Theaters",
  "The Beekeeper 2 hits US theaters January 15, 2027. Jason Statham returns. Get the story, cast, first movie recap and where to watch.", "/");

export default function Home() {
  const [poster, posterAlt] = IMG.official;
  const [art, artAlt, artNote] = IMG.clay;
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div>
            <h1>The Beekeeper 2: release date, cast, story and US theaters</h1>
            <p>He’s been busy. Jason Statham returns as Adam Clay, now a wanted man facing the organization that made him.</p>
            <p className="date">In theaters January 15, 2027</p>
            <Link className="btn" href="/where-to-watch-the-beekeeper-2">Find US theaters</Link>
            <Link className="btn alt" href="/the-beekeeper-story">Recap the first movie</Link>
          </div>
          <Image src={poster} alt={posterAlt} priority sizes="(max-width:760px) 100vw, 420px" />
        </div>
      </div>
      <div className="wrap">
        <h2>Explore the hive</h2>
        <ul className="hive">{Object.entries(PAGES).map(([s, p]) => <li key={s}><Link href={`/${s}`}>{p.nav}</Link></li>)}</ul>
        <article>
          <h2>What is The Beekeeper 2 about?</h2>
          <p>The secretive Beekeeper organization has gone rogue and aims to control the US government. Clay is pulled back into the fight against people who share his training. Timo Tjahjanto directs.</p>
          <figure><Image src={art} alt={artAlt} sizes="420px" /><figcaption>{artNote}</figcaption></figure>
          <h2>Who is in the cast?</h2>
          <p>{CAST.map(([n]) => n).join(", ")}. <Link href="/the-beekeeper-2-cast">See each role in The Beekeeper 2</Link>.</p>
          <Faq items={FAQ} />
        </article>
      </div>
      <Ld data={{ "@context": "https://schema.org", "@type": "Movie", name: "The Beekeeper 2", datePublished: "2027-01-15", contentRating: "R",
        image: `${SITE}/images/the-beekeeper-2-official-poster.jpg`, director: { "@type": "Person", name: "Timo Tjahjanto" },
        actor: CAST.map(([name]) => ({ "@type": "Person", name })), sameAs: "https://www.imdb.com/title/tt35935357/" }} />
    </>
  );
}
