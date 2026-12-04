/**
 * 三皮肤 × 四档设计 token 与渲染层注入（40 号契约 §7 / §7.2 · 链 C 层 2 · ② ui 端节点
 * · 后台端视觉重做载体）。① 建立 26-token 注入体系，② 补齐设计约束登记、零行为改动。
 *
 * 值源：design-system/01-视觉设计系统-2026-12-03.md §11（B/C 正式 26-token 表）、
 * prototype/BabyLog-分端多页面可交互UI原型-v4-2026-12-03.html 的 BL_KEYS / SKINS / BL_NIGHT
 * （只读参考，本节点不编辑；v4 40 页为唯一设计依据）。
 *
 * 【01 §1 两条不推荐理由 → 本文件设计约束（工单范围 5「必须带进设计约束」· 本体在下方 token 表）】
 * - B「奶油软糖」① 杏子与夜奶琥珀 #CBA36A 同族同明度 ⇒ 主色定向改覆盆子玫瑰 #B4506E
 *   （避琥珀：SKIN_SETS.B 的 primary / on-primary / primary-soft 均不含 #CBA36A）；
 *   ② 健康数据 / 金额表格在暖底可信感弱 ⇒ 后台数据密集场景恒套 degradeB() 低饱和退化，
 *   surface / ink / ink-2 / ink-3 / line / line-strong / on-primary / mask 共 8 键 k=1.00
 *   不退化，守高对比中性底 + 深墨字（02 §9.1 / §9.5）。退化只作用渲染层返回值，
 *   绝不写回 SKIN_SETS 静态表（01 §11.1.4 边界）。
 * - C「清冷诊所」与 v2 皮肤 B（清爽薄荷）气质重合、已被「不算太好看」检验 ⇒ SKIN_SETS.C
 *   为独立 26-token 冷色套（#1F6C86 / #F6F5F1 等），与 B 无任何共用取值、不退化为
 *   近单色灰 + teal（01 §11.2.3 / §11.2.4）。
 * 两约束均不改 skin 枚举、不改服务端存储、不砍 3×4 组合、不影响按账号同步一致性。
 *
 * 【落地形状说明】03 §1.2 建议 styles/tokens.scss，但本仓 package.json 全量 grep 无
 * sass / scss / less 依赖 ⇒ 不新建 scss、不引入 --bl-* 第二套注入体系（避免 03 §1.3
 * 「换肤半截」），沿用 ① 已落地的运行时 CSS 变量注入 applyAppearance()，把 26-token
 * 映射到本端既有 --el-* / --y-* 变量；A 皮肤不注入任何变量，保证基线不退化。
 * 【40 §十五 乙口径】ui 已切管理端前缀打 sys 侧镜像端点，后台端「按账号同步」真正生效；
 * 40 §十四 方案甲「仅本机生效」历史定性已消解。本文件只负责视觉渲染，不碰同步路径。
 *
 * 12 组合最省映射（§7.1）：SYSTEM 不是独立 token 套，由系统外观裁决产出 light/dark 后
 * 套对应皮肤套；NIGHT 六端共用单一 BL_NIGHT、皮肤主色不进入该档 ⇒ 只需 B/C 各 light+dark
 * 共 4 套 + BL_NIGHT 1 套，不产出 B.night / C.night。
 *
 * 皮肤 A 沿用本端现状色值不换（视觉专家勘正）：A 的 light/dark **不注入任何变量**，
 * 让 :root / html.dark 下既有 --el-* / --y-* 继续生效，保证基线不退化。
 *
 * B 皮肤低饱和退化（§7.2 / 01 §11.1.4）：后台为数据密集 / 表格场景，恒套用退化。
 * HSL 空间 H'=H, S'=S×k, L'=L（只降饱和度、不动色相与明度）；
 * k=0.60 高饱和彩色 11 键 / k=0.55 暖底与彩色淡底 7 键 / k=1.00 不退化 8 键
 * （surface 与 ink 等中性面板底、墨字、描边、反白字、遮罩守对比度，surface 不退化）。
 * 退化仅渲染层运行时变换，不改 skin 枚举、不改服务端存储、不砍 3×4 组合；
 * NIGHT 共用 BL_NIGHT 已是去饱和低刺激档，退化对其不适用。
 */
import type { Skin, AppearancePrefVO } from '@/api/babylog/appearancePref';

/** 26 键同集（v4 BL_KEYS 逐字沿用），键序即各套值数组的顺序。 */
export const BL_KEYS = [
  'bg', 'surface', 'surface-2', 'surface-3', 'ink', 'ink-2', 'ink-3', 'line', 'line-strong',
  'primary', 'primary-press', 'on-primary', 'primary-soft', 'accent', 'accent-text', 'success',
  'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'mask',
  'cat-feed', 'cat-sleep', 'cat-care', 'cat-other',
] as const;

export type TokenKey = (typeof BL_KEYS)[number];
export type TokenSet = Record<TokenKey, string>;
export type Variant = 'light' | 'dark' | 'night';

function BL(values: readonly string[]): TokenSet {
  const out = {} as TokenSet;
  BL_KEYS.forEach((k, i) => { out[k] = values[i]; });
  return out;
}

/** B/C 正式 26-token（01 §11.1 / §11.2 与 v4 SKINS.B/C 逐值一致）。 */
const SKIN_SETS: Record<Exclude<Skin, 'A'>, Record<'light' | 'dark', TokenSet>> = {
  B: {
    light: BL([
      '#FBF6EC', '#FFFFFF', '#F3EADB', '#E7D7C0', '#332A24', '#6B5B4E', '#9A8879', '#E7DAC6', '#D6C3A9',
      '#B4506E', '#973E59', '#FFFFFF', '#F5DEE6', '#6C9877', '#3E6249', '#3E7A4B', '#E2EFDF', '#A85C2E',
      '#F7E8D6', '#B23E3E', '#F8E2DE', 'rgba(40,28,20,.45)', '#D96A54', '#8876B8', '#7FB08A', '#B4506E',
    ]),
    dark: BL([
      '#1F1714', '#2A201C', '#352922', '#423229', '#F6EDE6', '#C9B5A6', '#94806F', '#3A2C25', '#4C3A30',
      '#E88AA4', '#F2A6BB', '#2A1018', '#4A2A38', '#9CC4A6', '#9CC4A6', '#8FC79C', '#2A3A2C', '#DE8A68',
      '#3E3020', '#E8867C', '#402620', 'rgba(0,0,0,.55)', '#E88A72', '#A796D0', '#9FC7A8', '#E88AA4',
    ]),
  },
  C: {
    light: BL([
      '#F6F5F1', '#FFFFFF', '#ECEAE3', '#DEDCD3', '#1C2A30', '#4E6069', '#849298', '#DCDCD4', '#C4C7BE',
      '#1F6C86', '#17566C', '#FFFFFF', '#DCEBF1', '#C16A52', '#8A4A34', '#2E7D6B', '#DDEDE7', '#A67028',
      '#F5EBD6', '#B33C3C', '#F7E2DF', 'rgba(20,30,34,.45)', '#C16A52', '#5C6FA8', '#6E9A8C', '#1F6C86',
    ]),
    dark: BL([
      '#121A1E', '#1B262C', '#243239', '#2F4048', '#EAF1F3', '#A9BCC3', '#758A92', '#2B3A42', '#3C4E57',
      '#6FB6D0', '#8AC9DE', '#0B2630', '#20404C', '#E0A182', '#E0A182', '#6DBFA6', '#1E3A34', '#DBA070',
      '#3A3020', '#E8867C', '#3A2622', 'rgba(0,0,0,.55)', '#E0A182', '#8E9FC8', '#8FBDB0', '#6FB6D0',
    ]),
  },
};

/** 夜奶档：跨皮肤共用一套，#CBA36A 锚点原值保留（01 §3.3 / v4 BL_NIGHT）。 */
const BL_NIGHT: TokenSet = BL([
  '#171310', '#221C14', '#2C2418', '#372D1D', '#EFE2CC', '#B8A88C', '#8A7C64', '#3A3022', '#4A3E2A',
  '#CBA36A', '#DBB67C', '#241A08', '#3A2E18', '#CBA36A', '#CBA36A', '#8FA97E', '#2A2E1E', '#B98F55',
  '#33281A', '#D08070', '#3A221C', 'rgba(0,0,0,.7)', '#C08A3E', '#8E9BC4', '#9DB99E', '#CBA36A',
]);

// ===== B 皮肤低饱和退化（01 §11.1.4，11 + 7 + 8 = 26 键全覆盖）=====
const DEGRADE_060: readonly TokenKey[] = [
  'primary', 'primary-press', 'accent', 'accent-text', 'success', 'warning', 'danger',
  'cat-feed', 'cat-sleep', 'cat-care', 'cat-other',
];
const DEGRADE_055: readonly TokenKey[] = [
  'bg', 'surface-2', 'surface-3', 'primary-soft', 'success-soft', 'warning-soft', 'danger-soft',
];
// k=1.00 不退化：surface / ink / ink-2 / ink-3 / line / line-strong / on-primary / mask

function hexToRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function rgbToHsl(r0: number, g0: number, b0: number): [number, number, number] {
  const r = r0 / 255, g = g0 / 255, b = b0 / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0, s = 0;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h * 360, s, l];
}

function hslToRgb(h0: number, s: number, l: number): [number, number, number] {
  const h = h0 / 360;
  const hue2rgb = (p: number, q: number, t: number): number => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function rgbToHex(c: [number, number, number]): string {
  return '#' + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** H'=H, S'=S×k, L'=L；rgba()（mask 等 k=1.00 键不进此函数）与非法值原样返回。 */
function scaleSaturation(value: string, k: number): string {
  if (!/^#[0-9A-Fa-f]{6}$/.test(value)) return value;
  const [h, s, l] = rgbToHsl(...hexToRgb(value));
  return rgbToHex(hslToRgb(h, s * k, l));
}

/** B 退化只作用于渲染层返回值，绝不写回 SKIN_SETS 静态表（01 §11.1.4 边界）。 */
export function degradeB(src: TokenSet): TokenSet {
  const out: TokenSet = { ...src };
  DEGRADE_060.forEach((k) => { out[k] = scaleSaturation(src[k], 0.60); });
  DEGRADE_055.forEach((k) => { out[k] = scaleSaturation(src[k], 0.55); });
  return out;
}

/** SYSTEM 由系统外观裁决产出 light / dark；NIGHT 是独立共用档（§7.1）。 */
export function resolveVariant(pref: AppearancePrefVO, systemDark: boolean): Variant {
  const m = pref.appearanceMode;
  if (m === 'NIGHT') return 'night';
  if (m === 'DARK') return 'dark';
  if (m === 'LIGHT') return 'light';
  return systemDark ? 'dark' : 'light';
}

/** null = 皮肤 A × light/dark 沿用现状色值不换（不注入任何变量）。 */
export function resolveTokenSet(pref: AppearancePrefVO, variant: Variant): TokenSet | null {
  if (variant === 'night') return BL_NIGHT;
  const skin = pref.skin;
  if (skin === 'A') return null;
  const set = SKIN_SETS[skin][variant];
  return skin === 'B' ? degradeB(set) : set;
}

/**
 * 26-token → 本端既有 CSS 变量（不引入 --bl-* 新变量：现有页面 / 组件全部引用
 * --el-* 与 --y-*，改名会破坏基线不退化；这也是「按端内既有变量体系映射」原则，
 * 与 v4 CORRECTIONS「色板取值各异、统一的是原则而非 hex」一致）。
 */
const TOKEN_TO_CSS: Partial<Record<TokenKey, readonly string[]>> = {
  bg: ['--y-page-bg', '--el-bg-color-page'],
  surface: ['--y-card-bg', '--el-bg-color', '--el-bg-color-overlay', '--el-fill-color-blank'],
  'surface-2': ['--el-fill-color-light', '--el-fill-color'],
  'surface-3': ['--el-fill-color-lighter'],
  ink: ['--el-text-color-primary'],
  'ink-2': ['--el-text-color-regular', '--el-text-color-secondary'],
  'ink-3': ['--el-text-color-placeholder', '--el-text-color-disabled'],
  line: ['--el-border-color', '--el-border-color-light', '--el-border-color-lighter', '--el-border-color-extra-light'],
  'line-strong': ['--el-border-color-dark'],
  primary: ['--el-color-primary'],
  'primary-press': ['--el-color-primary-dark-2'],
  'primary-soft': ['--el-color-primary-light-9'],
  success: ['--el-color-success'],
  'success-soft': ['--el-color-success-light-9'],
  warning: ['--el-color-warning'],
  'warning-soft': ['--el-color-warning-light-9'],
  danger: ['--el-color-danger'],
  'danger-soft': ['--el-color-danger-light-9'],
  mask: ['--el-mask-color'],
};

/** 需要清理 / 注入的 CSS 变量全集（去重），切换回 A 时必须清干净。 */
export const ALL_CSS_VARS: readonly string[] = (() => {
  const out: string[] = [];
  Object.values(TOKEN_TO_CSS).forEach((list) => (list ?? []).forEach((v) => {
    if (!out.includes(v)) out.push(v);
  }));
  return out;
})();

/**
 * 应用外观：① html.dark 驱动 Element Plus dark css-vars；② 清干净上次的 inline 覆盖
 * （inline 优先级高于 CSS 类规则，残留会让 A 皮肤带上 B/C 色）；③ 注入当前 token 套。
 */
export function applyAppearance(pref: AppearancePrefVO, systemDark: boolean): void {
  const variant = resolveVariant(pref, systemDark);
  const root = document.documentElement;
  root.classList.toggle('dark', variant !== 'light');
  ALL_CSS_VARS.forEach((k) => root.style.removeProperty(k));
  const set = resolveTokenSet(pref, variant);
  if (!set) return;
  (Object.keys(TOKEN_TO_CSS) as TokenKey[]).forEach((tokenKey) => {
    (TOKEN_TO_CSS[tokenKey] ?? []).forEach((cssVar) => root.style.setProperty(cssVar, set[tokenKey]));
  });
}
