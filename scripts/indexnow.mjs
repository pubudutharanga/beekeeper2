const key = "7f3a9c2e5b8d4a16b0c9e4f2a1d87c35", host = "thebeekeeper2.vercel.app";
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", { method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }) });
console.log(res.status, `${urlList.length} URLs submitted`);
