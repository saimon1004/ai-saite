import { test } from "node:test";
import assert from "node:assert/strict";
import { pageSignature, parseSitemap, nextState, applyLastmod, buildPayload } from "./freshness.mjs";

const page = (body, extra = "") =>
  `<html><head><title>料金</title><meta name="description" content="説明"><script type="application/ld+json">{"price":"100"}</script>${extra}</head><body><header>メニュー</header><main>${body}</main><footer>© 2026</footer><script>var a=1</script></body></html>`;

test("見た目だけの違い（CSS名・script・ヘッダー・フッター・余白）では変わらない", () => {
  const a = page('<p class="x">研修 <b>40</b>万円</p>', '<link href="/_astro/a.AAA.css">');
  const b = page('<p class="y">研修\n  <b>40</b>万円</p>', '<link href="/_astro/a.BBB.css">').replace("メニュー", "別のメニュー").replace("© 2026", "© 2027").replace("var a=1", "var a=2");
  assert.equal(pageSignature(a), pageSignature(b));
});

test("本文・題名・説明・構造化データ・画像の違いは変わったと見なす", () => {
  const base = page("<p>40万円</p><img src='/a.png' alt='図'>");
  for (const [from, to] of [["40万円", "50万円"], ["料金</title>", "費用</title>"], ['content="説明"', 'content="別"'], ['"100"', '"200"'], ["/a.png", "/b.png"]]) {
    assert.ok(base.includes(from));
    assert.notEqual(pageSignature(base), pageSignature(base.replace(from, to)), from);
  }
});

test("画像ファイル名のハッシュだけの違いは無視する", () => {
  assert.equal(pageSignature(page("<img src='/_astro/a.Ab3dEf9x.webp' alt=''>")), pageSignature(page("<img src='/_astro/a.Zz9yXw1q.webp' alt=''>")));
});

test("main の中の header と、リンク先の違いは変わったと見なす", () => {
  const base = page("<header>3時間</header><a href='/x/'>詳しく</a>");
  assert.notEqual(pageSignature(base), pageSignature(base.replace("3時間", "4時間")));
  assert.notEqual(pageSignature(base), pageSignature(base.replace("/x/", "/y/")));
});

test("変わったページだけ日時を変え、送れなかった分は次へ残す", () => {
  const old = "2026-12-10T00:00:00+09:00", now = "2027-01-05T10:00:00+09:00";
  const prev = { pages: { a: { sig: "1", lastmod: old }, b: { sig: "2", lastmod: old }, gone: { sig: "3", lastmod: old } }, pending: ["a"] };
  const next = nextState(prev, { a: "1", b: "9", new: "5" }, now);
  assert.deepEqual(next, {
    pages: { a: { sig: "1", lastmod: old }, b: { sig: "9", lastmod: now }, new: { sig: "5", lastmod: now } },
    pending: ["a", "b", "new", "gone"],
  });
  assert.deepEqual(nextState({ ...next, pending: [] }, { a: "1", b: "9", new: "5" }, "後").pending, []);
});

test("サイトマップの読み書き（2回かけても重複しない）", () => {
  const xml = "<urlset><url><loc>https://s/a/</loc></url><url><loc>https://s/b/</loc></url></urlset>";
  const once = applyLastmod(xml, { "https://s/a/": "2026-12-10T00:00:00+09:00", "https://s/b/": null });
  assert.equal(once, "<urlset><url><loc>https://s/a/</loc><lastmod>2026-12-10T00:00:00+09:00</lastmod></url><url><loc>https://s/b/</loc></url></urlset>");
  assert.equal(applyLastmod(once, { "https://s/a/": "2026-12-10T00:00:00+09:00" }), once);
  assert.deepEqual(parseSitemap(once), ["https://s/a/", "https://s/b/"]);
});

test("Bingに送る中身", () => {
  assert.deepEqual(buildPayload("https://sai-mon.co.jp", "k1", ["https://sai-mon.co.jp/lab/"]), {
    host: "sai-mon.co.jp", key: "k1", keyLocation: "https://sai-mon.co.jp/k1.txt", urlList: ["https://sai-mon.co.jp/lab/"],
  });
});
