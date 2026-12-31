// サイとモン（SAIMON調査室のキャラクター）をページに置くための部品。
// 絵は調査室の動画と同じ「体の画像＋顔のSVG」。顔は目と口が別の部品なので、まばたきと口の動きを付けられる。
// 使い方: <Fragment set:html={chara("rhino", "せりふ")} /> と、ページのどこかに <CharaRuntime /> を1回。
import rhinoFace from "../assets/characters/rhino-face.svg?raw";
import tigerFace from "../assets/characters/tiger-face.svg?raw";

export type Who = "rhino" | "tiger";
const faces: Record<Who, string> = { rhino: rhinoFace, tiger: tigerFace };
// サイ＝室長（落ち着いて解説）、モン＝調査員（すぐ試す）
const names: Record<Who, string> = { rhino: "サイ", tiger: "モン" };
const base = import.meta.env.BASE_URL;

// layers: 体の後ろ・前に重ねる絵（季節の小物など。src/lib/seasons.ts）
export const actor = (who: Who, layers: { back?: string; front?: string } = {}) =>
  `<span class="actor actor-${who}" role="img" aria-label="${names[who]}"><span class="actor-body">${layers.back ?? ""}<img src="${base}characters/${who}-base.webp" alt="" width="96" height="96" loading="lazy" decoding="async" />${faces[who]}${layers.front ?? ""}</span></span>`;

export const chara = (who: Who, line: string, opts: { flip?: boolean } = {}) =>
  `<div class="chara${opts.flip ? " chara-flip" : ""}" data-chara>${actor(who)}<p class="chara-bubble"><span class="chara-name">${names[who]}</span>${line}</p></div>`;

export const duo = () => `<div class="duo" data-chara>${actor("rhino")}${actor("tiger")}</div>`;
