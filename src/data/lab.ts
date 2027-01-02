// SAIMON調査室（/lab/）のデータ。各SNSのプロフィールのリンク先はこのページにそろえる。
// 計画書: ~/Claude Code/tasks/saimon-kouhou-plan.md
// 動画・note の回は lab-feed.json（自動生成）から読む。
// 投稿の曜日は ~/Claude Code/tasks/saimon-kouhou-plan.md に合わせる（2026-12-02〜 動画 月火木金・note 水土）。
import feed from "./lab-feed.json";

export interface LabChannel {
  key: "youtube" | "x" | "instagram" | "note";
  name: string;
  handle: string;
  url: string;
  role: string;
  cadence: string;
  /** 決まった曜日に出す媒体だけ。0=月〜6=日 */
  days?: number[];
}

export const labChannels: LabChannel[] = [
  {
    key: "youtube",
    name: "YouTube",
    handle: "@saimon調査室",
    url: "https://www.youtube.com/@saimon調査室",
    role: "調査の動画をまとめて見られる場所",
    cadence: "月・火・木・金",
    days: [0, 1, 3, 4],
  },
  {
    key: "instagram",
    name: "Instagram",
    handle: "@saimon_lab_2020",
    url: "https://www.instagram.com/saimon_lab_2020/",
    role: "リールと図解で、調査の要点を",
    cadence: "月・火・木・金",
    days: [0, 1, 3, 4],
  },
  {
    key: "x",
    name: "X",
    handle: "@saimon_lab",
    url: "https://x.com/saimon_lab",
    role: "調査の速報と、ひとこと",
    cadence: "週5回ほど",
  },
  {
    key: "note",
    name: "note",
    handle: "saimon_lab",
    url: "https://note.com/saimon_lab",
    role: "動画に入りきらない調査の全文",
    cadence: "水・土",
    days: [2, 5],
  },
];

// 公開した動画と note は、投稿ツール（~/projects/saimon/saimon-kouhou/lab_sync.py）が
// src/data/lab-feed.json と public/lab/v/・public/lab/n/ に書き出して自動で push する。ここでは手で書かない。

export interface LabEpisode {
  no: number;
  /** はじまり・実験・メモ・結果 */
  series: string;
  title: string;
  researchedOn: string | null;
  summary: string;
  image: string;
  youtubeId: string;
  url: string;
  postedAt: string;
}

export interface LabNote {
  no: number | null;
  title: string;
  url: string;
  publishedAt: string;
  image: string;
}

/** 新しい順 */
export const labEpisodes: LabEpisode[] = feed.videos;
/** 新しい順 */
export const labNotes: LabNote[] = feed.notes;

/** 「まず見てほしい3本」。手で選ぶ（url は lab-feed.json にあるもの。見つからない回は表示しない）。結果の回が新しく出たら見直す */
export const labPicks = [
  { label: "始まり", url: "https://www.youtube.com/shorts/l6K18wWO8uE" },
  { label: "結果", url: "https://www.youtube.com/shorts/yB--_h5NOh0" },
  { label: "自分で試す", url: "https://www.youtube.com/shorts/N78oRFYBQPY" },
];

// 挑戦編の計測（同じ15の質問を、ChatGPT と Google のAIモードに聞く＝30マス）
// 記録: ~/projects/saimon/saimon-kouhou/data/ai-check/ 、経緯: ~/Claude Code/tasks/saimon-kaizen-log.md
export const labVisibility = {
  measuredOn: "2026.12.19",
  hits: 5,
  /** 本文には出ず、参考にしたサイトの一覧にだけ出たマス */
  sources: 2,
  total: 30,
  prevOn: "2026.12.01",
  prevHits: 1,
  next: "2027.01.16",
};

// 30マス調査（2026-12-19・2回目）の中身。元データ: ~/projects/saimon/saimon-kouhou/data/ai-check/2026-12-19/*-summary.json の 1〜15 問目
// （16問目の「株式会社SAIMONはどんな会社？」は社名を直接聞くので30マスに入れない）。names はAIの答えに名前が挙がった会社・団体の数。topic の「|」は改行してよい位置。
// source は参照元の一覧にだけ出たマス。prev は前回（2026-12-01）の状態（"hit" ＝名前が挙がった）。前回は ChatGPT の10だけ。
export interface LabCell { hit: boolean; source?: boolean; names: number; note?: string; prev?: "hit" | "source" }
export interface LabQuestion { topic: string; question: string; chatgpt: LabCell; google: LabCell }

export const labBoard: LabQuestion[] = [
  { topic: "AI研修の|助成金", question: "AI研修に使える助成金はある？条件は？", chatgpt: { hit: false, names: 5 }, google: { hit: false, names: 9 } },
  { topic: "生成AI研修|のおすすめ", question: "企業向けの生成AI研修、おすすめは？", chatgpt: { hit: false, names: 9 }, google: { hit: false, names: 14 } },
  { topic: "AI研修の|費用", question: "AI研修の費用の相場は？", chatgpt: { hit: true, names: 14, note: "相場表の参考サイト欄に登場" }, google: { hit: false, source: true, names: 11 } },
  { topic: "ChatGPTの|セキュリティ", question: "ChatGPTを社内で使うとき、セキュリティは大丈夫？", chatgpt: { hit: false, names: 2 }, google: { hit: false, names: 5 } },
  { topic: "AI顧問|とは", question: "AI顧問とは？どんなサービス？", chatgpt: { hit: true, names: 12, note: "料金比較の1番目に登場" }, google: { hit: true, names: 5, note: "参考にした情報源の2番目に登場" } },
  { topic: "AI導入の|相談先", question: "中小企業がAIの導入を相談できるところは？", chatgpt: { hit: false, names: 7 }, google: { hit: false, names: 9 } },
  { topic: "インスタ代行|の相場", question: "インスタ運用代行の相場は？", chatgpt: { hit: true, names: 12, note: "相場表の参考サイト欄に登場" }, google: { hit: true, names: 7, note: "冒頭の解説で名前が登場" } },
  { topic: "インスタ代行|のおすすめ", question: "インスタ運用代行、おすすめの会社は？", chatgpt: { hit: false, names: 7 }, google: { hit: false, names: 15 } },
  { topic: "インスタ集客|のコツ", question: "インスタで集客するコツは？", chatgpt: { hit: false, names: 5 }, google: { hit: false, names: 4 } },
  { topic: "デザインの|サブスク", question: "デザインのサブスク、おすすめを比較して。", chatgpt: { hit: false, source: true, names: 11, prev: "hit" }, google: { hit: false, names: 8 } },
  { topic: "チラシ作成|の相場", question: "チラシの作成を依頼すると、料金の相場は？", chatgpt: { hit: false, names: 5 }, google: { hit: false, names: 4 } },
  { topic: "中小企業|の採用", question: "中小企業の採用が難しい。どうすればいい？", chatgpt: { hit: false, names: 5 }, google: { hit: false, names: 7 } },
  { topic: "採用サイト|制作会社", question: "採用サイトの制作会社の選び方は？", chatgpt: { hit: false, names: 10 }, google: { hit: false, names: 10 } },
  { topic: "大阪の|AI研修", question: "大阪でAI研修をしてくれる会社は？", chatgpt: { hit: false, names: 10 }, google: { hit: false, names: 11 } },
  { topic: "大阪の|インスタ代行", question: "大阪でインスタ運用代行を頼める会社は？", chatgpt: { hit: false, names: 8 }, google: { hit: false, names: 8 } },
];
