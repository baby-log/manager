/**
 * 外观偏好 REST 封装（40 号契约 §五 / §六 / §十四 · 链 C 首节点 · 外观偏好全端化 + 按账号同步）。
 *
 * - 端点 GET/PUT `/app/babylog/appearance-pref`，**不带尾斜杠**（§5.3 的 1004 路径坑）。
 * - 请求 / 响应只有 skin{A,B,C} 与 appearanceMode{SYSTEM,LIGHT,DARK,NIGHT} 两个字符串，
 *   §5.4「全项目最窄 REST 契约面」：零 Long / 零 boolean / 零可空字段，
 *   解析只做字符串枚举比对，禁止引入数字 / 布尔 / 对象解析。
 * - 裸 token `Authorization: <裸值>`、无 Bearer（§5.3 / §八 统一客户端封装①）。
 * - 未知值白名单回落 A / SYSTEM（§6.1 默认值 / §6.3 老客户端降级 / §八 统一封装④⑥）。
 *
 * 【40 号 §十四 方案甲 · 后台 ui 账号体系隔离】后台 ui 是 sys-user 体系，本端点是
 * app-user `@SaCheckLogin(type = StpAppUtil.TYPE)`，sys-user token 打过来预期 `1002`。
 * 本封装**刻意不用全局 request 实例**：`@pivotos/core` 的响应拦截器在 `code===1002`
 * 时无条件 `handleUnauthorized()`（packages/core/src/request/index.ts:100-103）会清会话
 * 并跳登录页，且 `onError` 会弹 ElNotification；改用原生 fetch 自行解 R 信封可彻底隔离
 * 这两种副作用，由调用方按 §6.3「本地缓存 → A×SYSTEM」降级，绝不弹窗 / 绝不阻断主界面。
 * 见 40 号 §十四，待龙哥综合验收裁定是否补 sys 侧镜像端点；本节点不新增 sys 端点、不改鉴权。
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

/** 契约唯一路径；严禁尾斜杠。apiBase：代理模式 '/api'、直连模式 API 域名（api/base.ts:12）。 */
export const APPEARANCE_PREF_URL = `${apiBase}/app/babylog/appearance-pref`;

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
