<script setup lang="ts">
/**
 * 外观设置承载体（40 号契约 §八-2 / §七 · 链 C 首节点 · 外观偏好全端化 + 按账号同步）。
 *
 * 形态 = 抽屉浮层（分组 / 弹层 / 抽屉 / 浮层），**非新增路由 page、非新增页面 ID**
 * （01 §11.9-5 / 02 §9.1 统一读法）：由 Navbar 顶栏入口触发，不注册动态路由，
 * 因此不触发 stores/permission.ts:9 的 component 串与目录逐字一致约束，也不新增菜单行 / 权限字符。
 *
 * Element Plus 组件全部显式 import（§八-2 硬约束）。
 * 皮肤三选 A/B/C（默认 A）× 明暗四档 SYSTEM/LIGHT/DARK/NIGHT（默认 SYSTEM）= 12 组合全可用。
 */
defineOptions({ name: 'AppearancePanel' });
import { computed, ref } from 'vue';
import { ElDrawer, ElRadioButton, ElRadioGroup, ElTag } from 'element-plus';
import {
  APPEARANCE_MODES, SKINS,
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
/** 三态状态提示（§6.2④ 不伪造同步成功；§十四 方案甲如实展示降级）。 */
const stateText: Record<AppearanceSyncState, string> = {
  synced: '已按账号同步',
  local: '本地缓存 · 仅本机生效',
  pending: '待上传（离线切换，联网后自动补发）',
};
const stateType: Record<AppearanceSyncState, 'success' | 'info' | 'warning'> = {
  synced: 'success', local: 'info', pending: 'warning',
};

async function choose(patch: { skin?: Skin; appearanceMode?: AppearanceMode }): Promise<void> {
  if (saving.value) return;
  saving.value = true;
  try { await store.save(patch); } finally { saving.value = false; }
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
            <span class="appearance-panel__card-text">{{ skinLabels[s] }}</span>
          </button>
        </div>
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
          跟随系统由浏览器 prefers-color-scheme 裁决 light / dark；夜奶档跨皮肤共用低刺激色板。
        </p>
      </div>

      <div class="appearance-panel__state">
        <ElTag :type="stateType[store.syncState]" size="small">{{ stateText[store.syncState] }}</ElTag>
        <p class="appearance-panel__hint">
          外观偏好按账号同步；当前设置仅保存在本机、仅本机生效。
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
.appearance-panel__swatch {
  width: 28px; height: 28px; flex: none;
  border-radius: 6px; border: 1px solid var(--el-border-color-lighter);
}
.appearance-panel__swatch--A { background: linear-gradient(135deg, #faf7f2 50%, #0f6e72 50%); }
.appearance-panel__swatch--B { background: linear-gradient(135deg, #fbf6ec 50%, #b4506e 50%); }
.appearance-panel__swatch--C { background: linear-gradient(135deg, #f6f5f1 50%, #1f6c86 50%); }
.appearance-panel__hint {
  margin: 10px 0 0; font-size: 12px; line-height: 1.6;
  color: var(--el-text-color-secondary);
}
.appearance-panel__state { border-top: 1px solid var(--el-border-color-lighter); padding-top: 16px; }
</style>
