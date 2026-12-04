<script setup lang="ts">
/**
 * 外观设置承载体（40 号契约 §八-2 / §七 / §十五 · 02 号 §9.2 · 链 C 层 2 · ② ui 端节点）。
 *
 * 形态 = 抽屉浮层（分组 / 弹层 / 抽屉 / 浮层），**非新增路由 page、非新增页面 ID**
 * （01 §11.9-5 / 02 §9.1 统一读法）：由 Navbar 顶栏入口触发，不注册动态路由，
 * 因此不触发 stores/permission.ts:9 的 component 串与目录逐字一致约束，也不新增菜单行 / 权限字符。
 *
 * Element Plus 组件全部显式 import（§八-2 硬约束）。
 * 皮肤三选 A/B/C（默认 A）× 明暗四档 SYSTEM/LIGHT/DARK/NIGHT（默认 SYSTEM）= 12 组合全可用。
 *
 * 【40 号 §十五 乙口径】① 已补 sys 侧镜像端点、ui 已切管理端前缀，后台端「按账号同步」
 * 真正生效；`40` §十四 方案甲「仅本机生效 / 同步永久不生效」历史定性已消解。三态文案
 * 按 `02` §9.2 如实反映（synced 已按账号同步 / local 本地缓存 / pending 待上传），不伪造同步成功。
 *
 * 【01 §1 两条风险 → 设计约束（工单范围 5「必须带进设计约束」）】
 * - B「奶油软糖」：① 杏子与夜奶琥珀 #CBA36A 同族同明度 ⇒ 主色定向改覆盆子玫瑰（避琥珀）；
 *   ② 健康数据 / 金额表格在暖底可信感弱 ⇒ 后台数据密集场景恒套低饱和退化（渲染层，
 *   tokens.ts degradeB() / 01 §11.1.4），强制高对比中性底 + 深墨字（02 §9.1 / §9.5）。
 * - C「清冷诊所」：与 v2 皮肤 B（清爽薄荷）气质重合、已被「不算太好看」检验 ⇒ 不得只是
 *   重复 v2 皮肤 B、不得退化为近单色灰 + teal（01 §11.2.3 / §11.2.4），落地为独立
 *   26-token 冷色套（tokens.ts SKIN_SETS.C），与 B 无任何共用取值。
 * 两约束均不改 skin 枚举、不改服务端存储、不砍 3×4 组合、不影响按账号同步一致性。
 */
defineOptions({ name: 'AppearancePanel' });
import { computed, ref } from 'vue';
import { ElButton, ElDrawer, ElRadioButton, ElRadioGroup, ElTag } from 'element-plus';
import {
  APPEARANCE_MODES, DEFAULT_APPEARANCE_PREF, SKINS,
  type AppearanceMode, type Skin,
} from '@/api/babylog/appearancePref';
import { useAppearanceStore, type AppearanceSyncState } from './store';

const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();

const store = useAppearanceStore();
const visible = computed({ get: () => props.modelValue, set: (v) => emit('update:modelValue', v) });
const saving = ref(false);

const skinLabels: Record<Skin, string> = {
  A: 'A · 温润沉静，日常记录的第一眼',
  B: 'B · 柔软治愈，带一点甜',
  C: 'C · 清冽克制，数据更聚焦',
};
const modeLabels: Record<AppearanceMode, string> = {
  SYSTEM: '跟随系统', LIGHT: '浅色', DARK: '深色', NIGHT: '夜奶',
};

/** 三态状态提示（02 §9.2 标签 + 说明、色·形·字三通道；§6.2④ 不伪造同步成功）。 */
const stateText: Record<AppearanceSyncState, string> = {
  synced: '已按账号同步',
  local: '本地缓存',
  pending: '待上传',
};
const stateHint: Record<AppearanceSyncState, string> = {
  synced: '登录其它设备会自动应用；切换后整条 PUT 写回服务端。',
  local: '仅本机生效 · 登录成功或联网后自动按账号同步。',
  pending: '已存到本机，待联网后自动补发一次再与账号对齐（非离线队列）。',
};
const stateType: Record<AppearanceSyncState, 'success' | 'info' | 'warning'> = {
  synced: 'success', local: 'info', pending: 'warning',
};

/** 01 §1 两条风险在 UI 层的可读说明（设计约束本体在 tokens.ts，见文件头）。 */
const skinConstraintHint =
  'B 主色避开夜奶琥珀、后台数据区自动低饱和退化（健康 / 金额列守高对比中性底）；'
  + 'C 为独立冷色 26-token 套，不重复旧版薄荷皮肤、不退化为近单色灰。';

const isDefault = computed(
  () => store.pref.skin === DEFAULT_APPEARANCE_PREF.skin
    && store.pref.appearanceMode === DEFAULT_APPEARANCE_PREF.appearanceMode,
);

async function choose(patch: { skin?: Skin; appearanceMode?: AppearanceMode }): Promise<void> {
  if (saving.value) return;
  saving.value = true;
  try { await store.save(patch); } finally { saving.value = false; }
}

/** 02 §9.2「恢复默认（A · 跟随系统）」：整条 PUT 回写，非 destructive、不做二次确认。 */
async function resetDefault(): Promise<void> {
  if (saving.value || isDefault.value) return;
  saving.value = true;
  try { await store.save({ ...DEFAULT_APPEARANCE_PREF }); } finally { saving.value = false; }
}

function onModeChange(value: unknown): void {
  const m = value as AppearanceMode;
  if (APPEARANCE_MODES.includes(m)) void choose({ appearanceMode: m });
}

/** §6.2⑤ 打开设置也触发一次对齐（有待上传标记先补发一次 PUT 再 GET）；失败静默。 */
function onOpen(): void { void store.pull(); }
</script>

<template>
  <ElDrawer v-model="visible" title="外观设置" size="360px" @open="onOpen">
    <div class="appearance-panel">
      <div class="appearance-panel__section">
        <div class="appearance-panel__label">皮肤</div>
        <div class="appearance-panel__cards">
          <button
            v-for="s in SKINS" :key="s" type="button"
            class="appearance-panel__card"
            :class="{ 'is-active': store.pref.skin === s }"
            :disabled="saving"
            @click="choose({ skin: s })"
          >
            <span class="appearance-panel__swatch" :class="`appearance-panel__swatch--${s}`" />
            <span class="appearance-panel__card-text">
              {{ skinLabels[s] }}
              <span v-if="s === 'A'" class="appearance-panel__default">默认</span>
            </span>
          </button>
        </div>
        <p class="appearance-panel__hint">{{ skinConstraintHint }}</p>
      </div>

      <div class="appearance-panel__section">
        <div class="appearance-panel__label">明暗（四档全端可用）</div>
        <ElRadioGroup
          :model-value="store.pref.appearanceMode"
          :disabled="saving"
          @update:model-value="onModeChange"
        >
          <ElRadioButton v-for="m in APPEARANCE_MODES" :key="m" :value="m">
            {{ modeLabels[m] }}
          </ElRadioButton>
        </ElRadioGroup>
        <p class="appearance-panel__hint">
          跟随系统由浏览器 prefers-color-scheme 裁决 light / dark；夜奶档跨皮肤共用低刺激色板（NIGHT 不进皮肤主色）。
        </p>
        <ElButton
          class="appearance-panel__reset"
          :disabled="saving || isDefault"
          @click="resetDefault"
        >
          恢复默认（A · 跟随系统）
        </ElButton>
      </div>

      <div class="appearance-panel__state">
        <ElTag :type="stateType[store.syncState]" size="small">
          <span class="appearance-panel__dot" aria-hidden="true" />{{ stateText[store.syncState] }}
        </ElTag>
        <p class="appearance-panel__hint" aria-live="polite">{{ stateHint[store.syncState] }}</p>
        <p class="appearance-panel__hint">
          外观偏好按账号同步（`40` §十五 乙口径）：sys 登录态下 GET / PUT 管理端镜像端点，
          登录其它设备会自动应用；离线切换先存本机，联网后自动补发一次再对齐。
        </p>
      </div>
    </div>
  </ElDrawer>
</template>

<style scoped>
.appearance-panel { display: flex; flex-direction: column; gap: 24px; }
.appearance-panel__label {
  font-size: 13px; font-weight: 600; margin-bottom: 12px;
  color: var(--el-text-color-primary);
}
.appearance-panel__cards { display: flex; flex-direction: column; gap: 10px; }
.appearance-panel__card {
  display: flex; align-items: center; gap: 12px; width: 100%;
  padding: 10px 12px; cursor: pointer; text-align: left;
  border: 1px solid var(--el-border-color); border-radius: 8px;
  background: var(--el-bg-color); color: var(--el-text-color-primary);
  font-size: 13px;
}
.appearance-panel__card:hover:not(:disabled) { border-color: var(--el-color-primary); }
.appearance-panel__card.is-active {
  border-color: var(--el-color-primary);
  box-shadow: 0 0 0 1px var(--el-color-primary) inset;
}
.appearance-panel__card:disabled { opacity: .6; cursor: not-allowed; }
.appearance-panel__card-text { flex: 1; }
.appearance-panel__default {
  margin-left: 6px; font-size: 11px; font-weight: 600;
  color: var(--el-color-primary);
}
.appearance-panel__swatch {
  width: 28px; height: 28px; flex: none;
  border-radius: 6px; border: 1px solid var(--el-border-color-lighter);
}
/* 三皮肤缩略色板取 01 §11 正式 token 值，非 v2 皮肤 B 预览色 */
.appearance-panel__swatch--A { background: linear-gradient(135deg, #faf7f2 50%, #0f6e72 50%); }
.appearance-panel__swatch--B { background: linear-gradient(135deg, #fbf6ec 50%, #b4506e 50%); }
.appearance-panel__swatch--C { background: linear-gradient(135deg, #f6f5f1 50%, #1f6c86 50%); }
.appearance-panel__hint {
  margin: 10px 0 0; font-size: 12px; line-height: 1.6;
  color: var(--el-text-color-secondary);
}
.appearance-panel__reset { margin-top: 12px; }
.appearance-panel__state { border-top: 1px solid var(--el-border-color-lighter); padding-top: 16px; }
.appearance-panel__dot {
  display: inline-block; width: 6px; height: 6px; margin-right: 6px;
  border-radius: 50%; background: currentColor; vertical-align: middle;
}
</style>
