// SAIMON調査室（/lab/）のデータ。各SNSのプロフィールのリンク先はこのページにそろえる。
// 計画書: ~/Claude Code/tasks/saimon-kouhou-plan.md
// 新しい回を公開したら episodes の先頭に足す（youtubeId を入れると「動画を見る」がその回に向く）。
// 投稿の曜日は ~/Claude Code/tasks/saimon-kouhou-plan.md に合わせる（2026-12-02〜 動画 月火木金・note 水土）。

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

export interface LabEpisode {
  no: number;
  series: "調査編" | "挑戦編" | "お役立ち編";
  title: string;
  researchedOn: string;
  summary: string;
  image: string;
  youtubeId?: string;
}

export const labEpisodes: LabEpisode[] = [
  {
    no: 2,
    series: "挑戦編",
    title: "質問を15個つくって、AIに聞いた",
    researchedOn: "2026.12.01",
    summary: "お客さまがAIに聞きそうな15の質問を、ChatGPTとGoogleのAIモードに。30マスのうち、SAIMONの名前が出たのは1マスだけでした。",
    image: "lab/ep02.webp",
    youtubeId: "uIfgfKv2Cac",
  },
  {
    no: 1,
    series: "挑戦編",
    title: "ChatGPTに「大阪のAI研修会社」を聞いてみた",
    researchedOn: "2026.11.29",
    summary: "TOP5に、SAIMONの名前はありませんでした。ここから、AIに候補として挙げてもらえる会社を目指します。",
    image: "lab/ep01.webp",
    youtubeId: "l6K18wWO8uE",
  },
];

// 挑戦編の計測（同じ15の質問を、ChatGPT と Google のAIモードに聞く＝30マス）
// 記録: ~/projects/saimon/saimon-kouhou/data/ai-check/ 、経緯: ~/Claude Code/tasks/saimon-kaizen-log.md
export const labVisibility = {
  measuredOn: "2026.12.01",
  hits: 1,
  total: 30,
  next: "2026.12.19",
};

// 30マス調査（2026-12-01）の中身。元データ: ~/projects/saimon/saimon-kouhou/data/ai-check/2026-12-01/*-summary.json の 1〜15 問目
// （16問目の「株式会社SAIMONはどんな会社？」は社名を直接聞くので30マスに入れない）。names はAIの答えに名前が挙がった会社・団体の数。topic の「|」は改行してよい位置。
export interface LabCell { hit: boolean; names: number; note?: string }
export interface LabQuestion { topic: string; question: string; chatgpt: LabCell; google: LabCell }

export const labBoard: LabQuestion[] = [
  { topic: "AI研修の|助成金", question: "AI研修に使える助成金はある？条件は？", chatgpt: { hit: false, names: 5 }, google: { hit: false, names: 4 } },
  { topic: "生成AI研修|のおすすめ", question: "企業向けの生成AI研修、おすすめは？", chatgpt: { hit: false, names: 14 }, google: { hit: false, names: 10 } },
  { topic: "AI研修の|費用", question: "AI研修の費用の相場は？", chatgpt: { hit: false, names: 19 }, google: { hit: false, names: 9 } },
  { topic: "ChatGPTの|セキュリティ", question: "ChatGPTを社内で使うとき、セキュリティは大丈夫？", chatgpt: { hit: false, names: 5 }, google: { hit: false, names: 10 } },
  { topic: "AI顧問|とは", question: "AI顧問とは？どんなサービス？", chatgpt: { hit: false, names: 16 }, google: { hit: false, names: 8 } },
  { topic: "AI導入の|相談先", question: "中小企業がAIの導入を相談できるところは？", chatgpt: { hit: false, names: 9 }, google: { hit: false, names: 12 } },
  { topic: "インスタ代行|の相場", question: "インスタ運用代行の相場は？", chatgpt: { hit: false, names: 15 }, google: { hit: false, names: 8 } },
  { topic: "インスタ代行|のおすすめ", question: "インスタ運用代行、おすすめの会社は？", chatgpt: { hit: false, names: 16 }, google: { hit: false, names: 10 } },
  { topic: "インスタ集客|のコツ", question: "インスタで集客するコツは？", chatgpt: { hit: false, names: 4 }, google: { hit: false, names: 8 } },
  { topic: "デザインの|サブスク", question: "デザインのサブスク、おすすめを比較して。", chatgpt: { hit: true, names: 10, note: "6番目に登場" }, google: { hit: false, names: 7 } },
  { topic: "チラシ作成|の相場", question: "チラシの作成を依頼すると、料金の相場は？", chatgpt: { hit: false, names: 9 }, google: { hit: false, names: 8 } },
  { topic: "中小企業|の採用", question: "中小企業の採用が難しい。どうすればいい？", chatgpt: { hit: false, names: 5 }, google: { hit: false, names: 9 } },
  { topic: "採用サイト|制作会社", question: "採用サイトの制作会社の選び方は？", chatgpt: { hit: false, names: 11 }, google: { hit: false, names: 6 } },
  { topic: "大阪の|AI研修", question: "大阪でAI研修をしてくれる会社は？", chatgpt: { hit: false, names: 10 }, google: { hit: false, names: 11 } },
  { topic: "大阪の|インスタ代行", question: "大阪でインスタ運用代行を頼める会社は？", chatgpt: { hit: false, names: 12 }, google: { hit: false, names: 8 } },
];
