import type { ExpenseQuery, ExpenseVO, PageResult } from '@pivotos/types';
import { request } from '../request';

/**
 * BabyLog 管理端费用记录（K16 / 37 号 §3.1、§六、§十二-2）。
 *
 * <p><b>只读边界</b>：sys 侧 AdminExpenseController 只有 GET /page 与 GET /{id}，
 * 不提供新增 / 编辑 / 删除 / 导出；写入一律走 App 侧 /app/babylog/expense/**。
 * 菜单 V2.2.27 复用 V2.2.15 运营只读页的 babylog:admin:list（不新增权限字符）。
 *
 * <p>金额 Q9 字符串、Long 全字符串、null 缺键容忍：见 @pivotos/types 的 ExpenseVO。
 * 菜单 component 串必须逐字为 `babylog/expense/index`（permission.ts 用
 * import.meta.glob 装配，目录名不一致会退化 404），本文件不改前端路由表。
 */

export const EXPENSE_API = {
  page: '/babylog/expense/page',
  detail: (id: string): string => `/babylog/expense/${id}`,
} as const;

/** 分页列表（跨用户全量只读；页面用 useTablePage 直接按 url 拉取，此函数供外部复用） */
export function pageExpense(params: ExpenseQuery): Promise<PageResult<ExpenseVO>> {
  return request.get<unknown, PageResult<ExpenseVO>>(EXPENSE_API.page, { params });
}

/** 详情（不存在 / 已软删统一 8480，不区分无权访问） */
export function getExpense(id: string): Promise<ExpenseVO> {
  return request.get<unknown, ExpenseVO>(EXPENSE_API.detail(id));
}
