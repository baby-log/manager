/**
 * 外观偏好 REST 封装（40 号契约 §五 / §六 / §八 / §十五 · 链 C 层 2 · ② ui 端节点
 * · 后台端按账号同步）。
 *
 * - 端点 GET/PUT `/babylog/appearance-pref`（**管理端前缀**），**不带尾斜杠**
 *   （§5.3 的 1004 路径坑）。① server 前置节点已按 `40` §十五 乙口径新增 sys 侧镜像端点
 *   （类级 `@SaCheckLogin(type = StpSysUtil.TYPE)`、复用 `AppearancePrefService` /
 *   `bl_appearance_pref` 同表、`user_id` 存 sys userId）；`getToken()` 取的即后台 sys 登录态
 *   裸 token，切到 sys 端点后鉴权天然对齐 ⇒ **后台端「按账号同步」真正生效**。
 *   app 侧 `/app/babylog/appearance-pref` 端点一行不动、四端依赖不变（§15.1 第 1 / 4 行）。
 *   `40` §十四 方案甲历史处置（sys-user 打 app-user 端点「预期 1002 / 吞 1002 / 仅本机生效」）
 *   已被 §十五 乙口径取代，不再适用；`40` 原文不编辑、只此处登记。
 * - 请求 / 响应只有 skin{A,B,C} 与 appearanceMode{SYSTEM,LIGHT,DARK,NIGHT} 两个字符串，
 *   §5.4「全项目最窄 REST 契约面」：零 Long / 零 boolean / 零可空字段，
 *   解析只做字符串枚举比对，禁止引入数字 / 布尔 / 对象解析（§八 统一封装③）。
 * - 裸 token `Authorization: <裸值>`、无 Bearer（§5.3 / §八 统一客户端封装①）。
 * - 未知值白名单回落 A / SYSTEM（§6.1 默认值 / §6.3 老客户端降级 / §八 统一封装④⑥）。
 *
 * 【1002 路径评估 · 如实登记，不裁定（Q4B (g) 重判未定性）】本封装沿用 ① 的原生 fetch
 * （不用全局 request 实例：`packages/core/src/request/index.ts:100-103` 在 `code===1002`
 * 时无条件 `handleUnauthorized()` 清会话并跳登录页、`onError` 弹通知）。切管理端前缀后，
 * 会话失效 `1002` 现有实现仍由 `call()` 抛错、调用方按 §6.3「本地缓存 → A×SYSTEM」兜底
 * （绝不弹窗 / 绝不阻断主界面）；而 U2 原意偏向 1002 走重登。二者取舍因 Q4B (g)「取乙后
 * 不再走 sys-user 降级、比较基准消失、前提已变」触发重判，龙哥 ① 08:31 验收未对 (g)
 * 单独定性 ⇒ ② 节点**不自行裁定、不做形式消项、不改 `call()` 行为**，评估结论写进四问
 * 报告「验证过 / 验证没过」栏，请综合验收明示。
 */
import { getToken } from '@pivotos/core';
import { apiBase } from '../base';

export type Skin = 'A' | 'B' | 'C';
export type AppearanceMode = 'SYSTEM' | 'LIGHT' | 'DARK' | 'NIGHT';

export interface AppearancePrefVO {
  skin: Skin;
  appearanceMode: AppearanceMode;
}

/** §5.2 全量替换语义：两字段均必填，切换时另一项原值回写（§6.2③ / §八 统一封装⑤）。 */
export type AppearancePrefSaveCmd = AppearancePrefVO;

/** 契约唯一路径（管理端前缀 · `40` §十五 乙口径）；严禁尾斜杠。apiBase：代理模式 '/api'、直连模式 API 域名（api/base.ts:12）。 */
export const APPEARANCE_PREF_URL = `${apiBase}/babylog/appearance-pref`;

export const SKINS: readonly Skin[] = ['A', 'B', 'C'];
export const APPEARANCE_MODES: readonly AppearanceMode[] = ['SYSTEM', 'LIGHT', 'DARK', 'NIGHT'];

/** 默认 A × SYSTEM（§6.1）：首次启动 / 未登录 / 无行 / 脏值降级 / 网络失败 的统一兜底。 */
export const DEFAULT_APPEARANCE_PREF: AppearancePrefVO = Object.freeze({
  skin: 'A',
  appearanceMode: 'SYSTEM',
});

/** 白名单回落：缺键 / null / 未知枚举一律回落默认，绝不把未知值注入 token 表（§6.3）。 */
export function normalizeAppearancePref(raw: unknown): AppearancePrefVO {
  const o = (raw ?? {}) as Record<string, unknown>;
  return {
    skin: SKINS.includes(o.skin as Skin) ? (o.skin as Skin) : 'A',
    appearanceMode: APPEARANCE_MODES.includes(o.appearanceMode as AppearanceMode)
      ? (o.appearanceMode as AppearanceMode)
      : 'SYSTEM',
  };
}

interface REnvelope<T> {
  code: number;
  msg?: string;
  data?: T;
  traceId?: string;
}

async function call(method: 'GET' | 'PUT', body?: AppearancePrefSaveCmd): Promise<AppearancePrefVO> {
  // 裸 token，无 Bearer；未登录时交由调用方按 §6.2⑥ 拦截，这里不带 Authorization 头。
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = token;
  if (body) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(APPEARANCE_PREF_URL, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const env = (await res.json()) as REnvelope<AppearancePrefVO>;
    // 1002 / 非零业务码 / 空响应：一律抛给调用方按 §6.3 兜底，绝不在此弹窗 / 阻断。
    if (!env || env.code !== 0) throw new Error(`R.code=${env?.code ?? 'empty'}`);
    return normalizeAppearancePref(env.data);
  } finally {
    clearTimeout(timer);
  }
}

/** §5.1 GET：无请求参数 / 无请求体，user_id 由服务端按 token 盖章，客户端绝不传。 */
export function getAppearancePref(): Promise<AppearancePrefVO> {
  return call('GET');
}

/** §5.2 PUT 幂等 upsert：整条覆盖两字段，响应返回覆盖后完整两字段供客户端对齐缓存。 */
export function putAppearancePref(body: AppearancePrefSaveCmd): Promise<AppearancePrefVO> {
  return call('PUT', normalizeAppearancePref(body));
}
