/**
 * 外观偏好本地缓存 + 六步登录时序（40 号契约 §6.2 / §6.3 / §十四 · 链 C 首节点）。
 *
 * ① 启动：先读本地缓存立即应用（避免换肤闪烁），无缓存 A×SYSTEM
 * ② 登录成功：GET 覆盖本地缓存并应用（router/guard.ts 内调用 pull）
 * ③ 在线切换：先读现值 → 整条 PUT 两字段 → 立即应用 + 更新本地缓存
 * ④ 离线切换：立即应用 + 写缓存（待上传标记），不发 PUT、不伪造同步成功
 * ⑤ 恢复在线 / 下次登录：有待上传标记先补发一次 PUT 再 GET，否则直接 GET
 * ⑥ 未登录：只用本地缓存 / 默认，不主动调端点（不制造 1002）
 * 冲突 = 服务端单点权威「最后写入胜」：无 version、无客户端时间戳比较、无通知（§6.2）。
 *
 * 【40 号 §十四 方案甲】后台 ui 为 sys-user 体系，打 app-user 端点预期 1002；
 * pull() 一律内层 try/catch 吞掉，回落「本地缓存 → A×SYSTEM」三级兜底，
 * 绝不弹窗、绝不阻断主界面。见 40 号 §十四，待龙哥综合验收裁定是否补 sys 侧镜像端点。
 */
import { defineStore } from 'pinia';
import { getToken } from '@pivotos/core';
import {
  DEFAULT_APPEARANCE_PREF,
  getAppearancePref,
  normalizeAppearancePref,
  putAppearancePref,
  type AppearancePrefVO,
} from '@/api/babylog/appearancePref';
import { applyAppearance } from './tokens';

const CACHE_KEY = 'babylog-appearance-pref';
const PENDING_KEY = 'babylog-appearance-pending';

/** 三态状态提示：已按账号同步 / 本地缓存 / 待上传（不伪造同步成功，§6.2④）。 */
export type AppearanceSyncState = 'synced' | 'local' | 'pending';

function readCache(): AppearancePrefVO {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? normalizeAppearancePref(JSON.parse(raw) as unknown) : { ...DEFAULT_APPEARANCE_PREF };
  } catch {
    return { ...DEFAULT_APPEARANCE_PREF };
  }
}

function writeCache(pref: AppearancePrefVO): void {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(pref)); } catch { /* 隐私模式：内存态兜底 */ }
}

function readPending(): boolean {
  try { return localStorage.getItem(PENDING_KEY) === '1'; } catch { return false; }
}

function writePending(pending: boolean): void {
  try {
    if (pending) localStorage.setItem(PENDING_KEY, '1');
    else localStorage.removeItem(PENDING_KEY);
  } catch { /* 忽略持久化失败 */ }
}

function currentSystemDark(): boolean {
  try { return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false; } catch { return false; }
}

export const useAppearanceStore = defineStore('appearance', {
  state: () => ({
    pref: readCache(),
    syncState: 'local' as AppearanceSyncState,
    initialized: false,
  }),
  actions: {
    /** §6.2① 启动：挂载前读本地缓存立即应用（main.ts 调用），避免换肤闪烁。 */
    init(): void {
      if (this.initialized) return;
      this.initialized = true;
      this.pref = readCache();
      this.syncState = readPending() ? 'pending' : 'local';
      this.apply();
      // SYSTEM 不是独立 token 套：由系统外观裁决产出 light/dark 后重套（§7.1）。
      const mq = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-color-scheme: dark)') : undefined;
      mq?.addEventListener?.('change', () => {
        if (this.pref.appearanceMode === 'SYSTEM') this.apply();
      });
      // §6.2⑤ 恢复在线：有待上传标记先补发一次 PUT 再 GET 对齐。
      window.addEventListener('online', () => { void this.pull(); });
    },

    apply(): void {
      applyAppearance(this.pref, currentSystemDark());
    },

    /**
     * §6.2② 登录成功 GET 覆盖本地缓存；⑤ 恢复在线补发；
     * §十四 方案甲：1002 / 会话异常 / 网络失败一律吞掉，回落本地缓存，绝不弹窗 / 阻断。
     */
    async pull(): Promise<void> {
      // ⑥ 未登录：只用本地缓存，不调端点
      if (!getToken()) {
        this.pref = readCache();
        this.syncState = readPending() ? 'pending' : 'local';
        this.apply();
        return;
      }
      try {
        if (readPending()) {
          // ⑤ 先补发一次 PUT（把本地值推上去，即「最后一次写入」），再 GET 对齐。
          // 补发失败必须保留 pending 与「待上传」文案，且不再继续 GET：服务端此时仍是
          // 旧值，GET 会把旧值拉回覆盖本地离线改动（永久丢失）。只有 PUT 成功才说明
          // 离线值已抵达服务端，才继续往下走 GET。
          try {
            await putAppearancePref({ ...this.pref });
          } catch {
            // §9.3 状态机：任一失败保持 pending，禁止 pending→local 静默降级；
            // 下次恢复在线 / 登录继续补发（仍是一个本地布尔 + 一次补发，不改 §6.2 语义）。
            this.pref = readCache();
            this.syncState = 'pending';
            this.apply();
            return;
          }
        }
        // pending 只在 GET 成功后清除：GET 成功才与服务端对齐，方可置 'synced'。
        const remote = await getAppearancePref();
        this.pref = remote;
        writeCache(remote);
        writePending(false);
        this.syncState = 'synced';
        this.apply();
      } catch {
        // 见 40 号 §十四：sys-user token 打 app-user 端点预期 1002；§6.3 网络失败 / 空响应
        // 同样三级兜底「本地缓存 → A×SYSTEM」。偏好读取失败绝不阻塞主界面。
        // GET 失败不覆盖本地缓存；若仍有 pending（PUT 成功但 GET 未对齐），readPending()
        // 仍为 true → 维持 'pending'，绝不静默回落 'local'（§9.3）。
        // 待龙哥综合验收裁定是否补 sys 侧镜像端点；本节点不新增端点、不改鉴权。
        this.pref = readCache();
        this.syncState = readPending() ? 'pending' : 'local';
        this.apply();
      }
    },

    /**
     * §6.2③ 在线切换 / ④ 离线切换：先读现值 → 整条 PUT 两字段（§八 统一封装⑤）→
     * 立即应用 + 更新本地缓存。失败只写「待上传」标记，绝不伪造同步成功。
     */
    async save(patch: Partial<AppearancePrefVO>): Promise<void> {
      const next = normalizeAppearancePref({ ...this.pref, ...patch });
      this.pref = next;
      writeCache(next);
      this.apply();
      // ④ 离线 / ⑥ 未登录：立即应用 + 写缓存（待上传标记），不发 PUT
      if (!getToken() || navigator.onLine === false) {
        writePending(true);
        this.syncState = 'pending';
        return;
      }
      try {
        const remote = await putAppearancePref({ ...next });
        this.pref = remote;
        writeCache(remote);
        writePending(false);
        this.syncState = 'synced';
        this.apply();
      } catch {
        writePending(true);
        this.syncState = 'pending';
      }
    },
  },
});
