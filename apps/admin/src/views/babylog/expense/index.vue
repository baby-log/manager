<script setup lang="ts">
defineOptions({ name: 'BabylogExpense' });
import { computed, ref } from 'vue';
import {
  ElButton,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElInput,
  ElOption,
  ElSelect,
  ElTableColumn,
  ElTag,
} from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import { YTable } from '@pivotos/ui';
import type { YTableColumn } from '@pivotos/ui';
import { EXPENSE_CATEGORIES } from '@pivotos/types';
import type { ExpenseQuery, ExpenseVO } from '@pivotos/types';
import { formatDate } from '@pivotos/core';
import { EXPENSE_API, getExpense } from '@/api/babylog/expense';
import { useTablePage } from '@/hooks';

/**
 * 管理端 · 费用记录只读页（K16 / 37 号 §3.1、§六、§十二-2）。
 *
 * <p><b>只读边界</b>：sys 侧 AdminExpenseController 只有 GET /page 与 GET /{id}，
 * 本页不提供新增 / 编辑 / 删除 / 导出按钮；写入一律在 App 侧 /app/babylog/expense/**。
 * 菜单 V2.2.27 复用 V2.2.15 运营只读页的 babylog:admin:list（零新增权限字符），
 * 靠菜单可见性 + 类级 @SaCheckLogin(sys) 控制访问，接口侧零方法级权限注解。
 *
 * <p><b>动态路由</b>：菜单 component 串必须是 `babylog/expense/index`
 * （与目录逐字一致，permission.ts 用 import.meta.glob 装配），本页不改前端路由表。
 *
 * <p><b>Q9 金额</b>：amount / quantity / unitPrice 恒为 JSON 字符串（DECIMAL(10,2)、
 * 两位小数 ROUND_HALF_UP）。展示直接拼接；本页小计先换算成「分」整数再累加，
 * 绝不浮点直接求和（0.1 + 0.2 尾差）。Long 全字符串、null 缺键容忍同全局契约。
 *
 * <p><b>Q8-5 首版无导出</b>：bl_expenses 是 E2 服务端专用表，不进 SyncTable、
 * 不参与 /sync/changes ⇒ 导出通道天然不含本表；页面文案同步写清，避免预期落差。
 * 首版亦无小票附件（Q8-3）、无本地加密（Q8-6，本页只内存态列表缓存）。
 */

const { loading, rows, total, params, load, search, reset } = useTablePage<ExpenseVO, ExpenseQuery>({
  url: EXPENSE_API.page,
  query: { category: '', childId: '', monthStart: '', monthEnd: '' },
});

const categoryText = ref('');
const childIdText = ref('');
/** 月份 YYYY-MM → 服务端要 epoch millis 字符串；空串 = 全部时间 */
const monthText = ref('');

/** YYYY-MM → [月初 00:00:00.000, 月末 23:59:59.999]，服务端用 ge/le 含端点。 */
function monthRange(text: string): { start: string; end: string } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(text);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  const start = new Date(year, month - 1, 1, 0, 0, 0, 0).getTime();
  const end = new Date(year, month, 1, 0, 0, 0, 0).getTime() - 1;
  return { start: String(start), end: String(end) };
}

function handleSearch(): void {
  const range = monthRange(monthText.value);
  if (range) {
    params.monthStart = range.start;
    params.monthEnd = range.end;
  } else {
    delete params.monthStart;
    delete params.monthEnd;
  }
  params.category = categoryText.value || '';
  params.childId = childIdText.value || '';
  void search();
}

function handleReset(): void {
  categoryText.value = '';
  childIdText.value = '';
  monthText.value = '';
  void reset();
}

function categoryLabel(value?: string): string {
  return EXPENSE_CATEGORIES.find((c) => c.value === value)?.label ?? value ?? '—';
}

/** epoch millis 字符串 → 展示时间（Long 全局序列化为 String） */
function formatMillis(value?: string): string {
  return value ? formatDate(Number(value)) : '—';
}

/** Q9：定点小数字符串 → 整数「分」，避免浮点尾差。 */
function toCents(text?: string): number {
  if (!text) return 0;
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!m) return 0;
  return Number(m[1]) * 100 + (m[2] ? Number(m[2].padEnd(2, '0')) : 0);
}

/** 仅当前页小计（端侧聚合，Q8-4 不改统计口径、不新增图表库、服务端不加统计端点）。 */
const pageTotal = computed(() =>
  (rows.value.reduce((sum, row) => sum + toCents(row.amount), 0) / 100).toFixed(2),
);

const columns: YTableColumn<ExpenseVO>[] = [
  { prop: 'id', label: '记录 ID', width: 180, align: 'center' },
  { prop: 'userId', label: '归属用户 ID', width: 180, align: 'center' },
  {
    prop: 'childId',
    label: '宝宝 ID',
    width: 180,
    align: 'center',
    formatter: (row) => row.childId || '全家共用',
  },
  { prop: 'category', label: '品类', width: 100, align: 'center', slot: 'category' },
  { prop: 'productNameSnapshot', label: '商品名快照', minWidth: 140 },
  { prop: 'brandSnapshot', label: '品牌快照', minWidth: 110 },
  { prop: 'specSnapshot', label: '规格快照', minWidth: 110 },
  {
    prop: 'amount',
    label: '金额（元）',
    width: 110,
    align: 'right',
    formatter: (row) => (row.amount ? `¥${row.amount}` : '—'),
  },
  { prop: 'quantity', label: '数量', width: 90, align: 'right' },
  { prop: 'unitPrice', label: '单价', width: 100, align: 'right' },
  {
    prop: 'purchasedAt',
    label: '购买时间',
    width: 170,
    formatter: (row) => formatMillis(row.purchasedAt),
  },
  { prop: 'channel', label: '渠道', minWidth: 110 },
  { prop: 'merchant', label: '商家', minWidth: 120 },
  { prop: 'note', label: '备注', minWidth: 160 },
];

// ---------- 详情（只读，无写操作） ----------
const detailVisible = ref(false);
const detailLoading = ref(false);
const detail = ref<ExpenseVO | null>(null);

async function openDetail(row: ExpenseVO): Promise<void> {
  detailLoading.value = true;
  try {
    detail.value = await getExpense(row.id);
    detailVisible.value = true;
  } finally {
    detailLoading.value = false;
  }
}

function d(value?: string): string {
  return value === undefined || value === null || value === '' ? '—' : value;
}
</script>

<template>
  <div class="page-card">
    <div class="expense-page__tip">
      跨用户全量只读：费用记录由 App 端录入，管理端只查、不改、不删。
      婴儿家庭消费金额属敏感数据，查看操作留审计。首版不提供导出（费用表不进同步 / 导出通道），
      不提供小票附件与本地加密；列表仅内存态缓存，随页面销毁。
    </div>

    <div class="expense-page__search">
      <ElSelect v-model="categoryText" clearable placeholder="全部品类" class="expense-page__field">
        <ElOption
          v-for="c in EXPENSE_CATEGORIES"
          :key="c.value"
          :label="c.label"
          :value="c.value"
        />
      </ElSelect>
      <ElDatePicker
        v-model="monthText"
        type="month"
        value-format="YYYY-MM"
        placeholder="全部月份"
        class="expense-page__field"
      />
      <ElInput v-model="childIdText" clearable placeholder="宝宝 ID（空=全部，含全家共用）" class="expense-page__field" />
      <ElButton v-hasPermi="'babylog:admin:list'" type="primary" :icon="Search" :loading="loading" @click="handleSearch">
        查询
      </ElButton>
      <ElButton @click="handleReset">重置</ElButton>
    </div>

    <YTable
      v-model:page-num="params.pageNum"
      v-model:page-size="params.pageSize"
      :loading="loading"
      :data="rows"
      :columns="columns"
      :total="total"
      row-key="id"
      @refresh="load"
    >
      <template #category="{ row }">
        <ElTag disable-transitions>{{ categoryLabel((row as ExpenseVO).category) }}</ElTag>
      </template>
      <ElTableColumn label="操作" width="90" align="center" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openDetail(row as ExpenseVO)">详情</ElButton>
        </template>
      </ElTableColumn>
    </YTable>

    <div class="expense-page__total">
      本页金额小计：<b>¥{{ pageTotal }}</b>
      <span>（端侧聚合，仅统计当前页；按月总额 / 品类占比 / 趋势在 App 端统计页呈现）</span>
    </div>

    <ElDialog v-model="detailVisible" title="费用记录详情（只读）" width="720px">
      <ElDescriptions v-if="detail" :column="2" border>
        <ElDescriptionsItem label="记录 ID">{{ d(detail.id) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="归属用户 ID">{{ d(detail.userId) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="宝宝 ID">{{ detail.childId ? d(detail.childId) : '全家共用' }}</ElDescriptionsItem>
        <ElDescriptionsItem label="品类">{{ categoryLabel(detail.category) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="金额（元）">{{ detail.amount ? `¥${detail.amount}` : '—' }}</ElDescriptionsItem>
        <ElDescriptionsItem label="数量">{{ d(detail.quantity) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="单价">{{ d(detail.unitPrice) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="购买时间">{{ formatMillis(detail.purchasedAt) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="产品 ID">{{ d(detail.productId) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="商品名快照">{{ d(detail.productNameSnapshot) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="品牌快照">{{ d(detail.brandSnapshot) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="规格快照">{{ d(detail.specSnapshot) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="渠道">{{ d(detail.channel) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="商家">{{ d(detail.merchant) }}</ElDescriptionsItem>
        <ElDescriptionsItem label="备注" :span="2">{{ d(detail.note) }}</ElDescriptionsItem>
      </ElDescriptions>
      <div v-else class="expense-page__empty">加载中…</div>
      <template #footer>
        <ElButton :loading="detailLoading" @click="detailVisible = false">关闭</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<style scoped>
.expense-page__tip {
  margin-bottom: 12px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

.expense-page__search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.expense-page__field {
  width: 210px;
}

.expense-page__total {
  margin-top: 12px;
  font-size: 13px;
  color: var(--el-text-color-regular);
}

.expense-page__total span {
  margin-left: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.expense-page__empty {
  padding: 24px 0;
  text-align: center;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
</style>
