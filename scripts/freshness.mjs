// サイトマップの更新日（lastmod）と、Bing への更新通知（IndexNow）。
// 前回の公開で置いた記録（/freshness-state.json）と dist/ の本文を比べ、中身が変わったページだけを扱う。
//
//   node scripts/freshness.mjs prepare        公開の前: サイトマップに更新日を書き、新しい記録を dist に置く
//   node scripts/freshness.mjs notify         公開の後: 送る内容を表示するだけ
//   node scripts/freshness.mjs notify --send  公開の後: 実際に送る（GitHub Actions だけが使う）
//
// - 共通のヘッダー・フッター・CSS・script だけの変更は「変わった」に数えない。
// - 同じファイル名のまま画像だけ差し替えた場合は気づけない。ファイル名を変えること。
// - 送れなかった通知は記録の pending に残り、次の公開で送り直す。
// - 記録がまだ無い初回は scripts/freshness-seed.json を使う。
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const SITE = "https://sai-mon.co.jp";
// IndexNow の鍵は、public/<鍵>.txt として公開して持ち主を示すためのもの（秘密情報ではない）。
const INDEXNOW_KEY = "c4270962ac4684415a6f5e2fa9e816f5";
const SITEMAP = "dist/sitemap-0.xml";
const STATE = "freshness-state.json";

export function pageSignature(html) {
  const pick = (re) => (html.match(re)?.[1] ?? "").trim();
  const jsonLd = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  // <main> の中は見出しの <header> なども本文。<main> が無いページだけ、共通のヘッダーとフッターを外す
  const main = html.match(/<main[\s>][\s\S]*<\/main>/i)?.[0];
  const body = (main ?? (html.match(/<body[\s>][\s\S]*<\/body>/i)?.[0] ?? html).replace(/<(header|footer|nav)[\s>][\s\S]*?<\/\1>/gi, ""))
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)[\s>][\s\S]*?<\/\1>/gi, "");
  const media = [...body.matchAll(/<(?:a|img|video|source|iframe)\b[^>]*>/gi)].map(([tag]) =>
    ["href", "src", "alt"].map((k) => tag.match(new RegExp(`\\s${k}=(?:"([^"]*)"|'([^']*)')`, "i"))?.slice(1).find(Boolean) ?? "").join("|"),
  );
  const text = body.replace(/<[^>]+>/g, " ");
  const parts = [pick(/<title>([\s\S]*?)<\/title>/i), pick(/<meta name="description" content="([^"]*)"/i), ...jsonLd, ...media, text]
    .map((s) => s.replace(/(\/_astro\/[^"'\s|]+?)\.[\w-]{8}(?=[._])/g, "$1").replace(/\s+/g, ""));
  return createHash("sha256").update(parts.join("\n")).digest("hex").slice(0, 16);
}

export const parseSitemap = (xml) =>
  [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

export const applyLastmod = (xml, lastmod) =>
  xml.replace(/<url>([\s\S]*?)<\/url>/g, (whole, u) => {
    const date = lastmod[u.match(/<loc>(.*?)<\/loc>/)[1]];
    return date ? `<url>${u.replace(/<lastmod>.*?<\/lastmod>/, "").replace("</loc>", `</loc><lastmod>${date}</lastmod>`)}</url>` : whole;
  });

export function nextState(prev, signatures, now) {
  const pages = {};
  const changed = [];
  for (const [url, sig] of Object.entries(signatures)) {
    const before = prev.pages[url];
    pages[url] = before?.sig === sig ? before : { sig, lastmod: now };
    if (pages[url] !== before) changed.push(url);
  }
  const removed = Object.keys(prev.pages).filter((url) => !(url in signatures));
  return { pages, pending: [...new Set([...prev.pending, ...changed, ...removed])] };
}

export const buildPayload = (site, key, urlList) => ({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList });

async function get(url) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { "cache-control": "no-cache" } });
      if (res.ok || res.status === 404) return res;
      throw new Error(`HTTP ${res.status}`);
    } catch (e) {
      if (i === 2) throw new Error(`${url} を読めません (${e.message})`);
      await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
    }
  }
}

async function readPrevious() {
  const res = await get(`${SITE}/${STATE}?t=${Date.now()}`);
  const state = JSON.parse(res.status === 404 ? await readFile(new URL("./freshness-seed.json", import.meta.url), "utf8") : await res.text());
  if (!state.pages || !Array.isArray(state.pending)) throw new Error("前回の記録の形が違います");
  return state;
}

export async function signDist(dir = "dist") {
  const urls = parseSitemap(await readFile(`${dir}/sitemap-0.xml`, "utf8"));
  if (urls.length === 0) throw new Error("サイトマップが空です");
  return Object.fromEntries(await Promise.all(urls.map(async (url) =>
    [url, pageSignature(await readFile(`${dir}${decodeURI(new URL(url).pathname)}index.html`, "utf8"))])));
}

const jstNow = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 19) + "+09:00";

async function prepare() {
  const state = nextState(await readPrevious(), await signDist(), jstNow());
  const lastmod = Object.fromEntries(Object.entries(state.pages).map(([url, p]) => [url, p.lastmod]));
  await writeFile(SITEMAP, applyLastmod(await readFile(SITEMAP, "utf8"), lastmod));
  await writeFile(`dist/${STATE}`, JSON.stringify(state, null, 1));
  console.log(`${Object.keys(lastmod).length}ページに更新日を付けました。通知の対象: ${state.pending.length}件`);
  for (const url of state.pending) console.log(`  ${url}`);
}

async function notify(send) {
  const state = JSON.parse(await readFile(`dist/${STATE}`, "utf8"));
  if (state.pending.length === 0) return console.log("中身の変わったページはありません。通知しません。");
  const payload = buildPayload(SITE, INDEXNOW_KEY, state.pending);
  console.log(JSON.stringify(payload, null, 2));
  if (!send) return console.log("表示だけです。送っていません。");
  const key = await get(payload.keyLocation);
  if (!key.ok || (await key.text()).trim() !== INDEXNOW_KEY) throw new Error("鍵のファイルが公開されていません");
  const res = await fetch("https://www.bing.com/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000),
  });
  if (res.status !== 200 && res.status !== 202) throw new Error(`Bing の応答 HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  await writeFile(`dist/${STATE}`, JSON.stringify({ ...state, pending: [] }, null, 1));
  console.log(`Bing が受け付けました（HTTP ${res.status}・${payload.urlList.length}件）。検索やAIの回答に載る保証ではありません。`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [command, flag] = process.argv.slice(2);
  if (command === "prepare") await prepare();
  else if (command === "notify") await notify(flag === "--send");
  else throw new Error("prepare か notify を指定してください");
}
