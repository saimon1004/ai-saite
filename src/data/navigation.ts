export interface NavItem {
  label: string;
  labelEn: string;
  href: string;
}

export const navigation: NavItem[] = [
  { label: "トップ", labelEn: "HOME", href: "/" },
  { label: "サービス一覧", labelEn: "SERVICES", href: "/services/" },
  { label: "AI研修", labelEn: "AI TRAINING", href: "/ai-training/" },
  { label: "おまかせグラム", labelEn: "INSTAGRAM", href: "/insta-auto/" },
  { label: "サブスクデザイン", labelEn: "DESIGN", href: "/subsc-design/" },
  { label: "顔の見えるFAQ", labelEn: "VIDEO FAQ", href: "/video-faq/" },
  { label: "導入事例", labelEn: "CASES", href: "/cases/" },
  { label: "SAIMON調査室", labelEn: "LAB", href: "/lab/" },
  { label: "お問い合わせ", labelEn: "CONTACT", href: "/contact/" },
];

// ヘッダーのメニュー（2026-12-23 日本語に整理）。サービスは「任せる／育てる」にまとめ、増えてもヘッダーが長くならないようにする。
export interface HeaderService {
  name: string;
  kind: string;
  href: string;
}

export const headerServices: { label: string; items: HeaderService[] }[] = [
  {
    label: "任せる",
    items: [
      { name: "おまかせグラム", kind: "飲食店のインスタ運用", href: "/insta-auto/" },
      { name: "サブスクデザイン", kind: "デザインとSNS運営", href: "/subsc-design/" },
      { name: "顔の見えるFAQ", kind: "動画で答えるチャットボット", href: "/video-faq/" },
    ],
  },
  {
    label: "育てる",
    items: [
      { name: "AI IMPACT LAB", kind: "企業向けAI研修", href: "/ai-training/" },
      { name: "AI顧問", kind: "AI活用の相談と伴走", href: "/ai-advisor/" },
      { name: "採用HP内製化", kind: "採用HPを自社で更新", href: "/recruit-hp/" },
    ],
  },
];

export const headerLinks: { label: string; href: string; key: string }[] = [
  { label: "AIさん、うち出てる？", href: "/ai-visibility/", key: "ai-visibility" },
  { label: "導入事例", href: "/cases/", key: "cases" },
  { label: "調査室", href: "/lab/", key: "lab" },
  { label: "会社概要", href: "/company/", key: "company" },
];
