// SAIMON調査室（/lab/）のデータ。各SNSのプロフィールのリンク先はこのページにそろえる。
// 計画書: ~/Claude Code/tasks/saimon-kouhou-plan.md
// 新しい回を公開したら episodes の先頭に足す（youtubeId を入れると「動画を見る」がその回に向く）。

export interface LabChannel {
  key: "youtube" | "x" | "instagram" | "note";
  name: string;
  handle: string;
  url: string;
  role: string;
  cadence: string;
}

export const labChannels: LabChannel[] = [
  {
    key: "youtube",
    name: "YouTube",
    handle: "@saimon調査室",
    url: "https://www.youtube.com/@saimon調査室",
    role: "調査の動画をまとめて見られる場所",
    cadence: "火・金",
  },
  {
    key: "instagram",
    name: "Instagram",
    handle: "@saimon_lab_2020",
    url: "https://www.instagram.com/saimon_lab_2020/",
    role: "リールと図解で、調査の要点を",
    cadence: "火・金",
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
    cadence: "木",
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
    no: 1,
    series: "挑戦編",
    title: "ChatGPTに「大阪のAI研修会社」を聞いてみた",
    researchedOn: "2026.11.29",
    summary: "TOP5に、SAIMONの名前はありませんでした。ここから、AIに候補として挙げてもらえる会社を目指します。",
    image: "lab/ep01.webp",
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
