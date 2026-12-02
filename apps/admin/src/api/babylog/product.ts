import type { ProductEditRequest, ProductVO } from '@pivotos/types';
import { request } from '../request';

/**
 * BabyLog 内置产品库（/babylog/product，M10 契约 + K16/Q6 新增）。
 * K16/Q6 起提供 POST 新增内置产品行：服务端强制 is_builtin=1、
 * 在 31~90 预留段单调分配 id，产物恒为内置行（37 号 §8.2、V2.2.26 的 5014 F 行）。
 * 改动经 App 端 base 通道增量下发（server_updated_at / version 语义，服务端盖章）。
 */

/**
 * 新增内置产品（K16 / Q6；方法级权限 babylog:product:add）。
 * 复用 ProductEditCmd 校验；返回新 id（Long → 前端 string）。
 * 8345 / 8349 / 8348 语义不动：产物恒内置行，仍在 8349 允许范围内。
 */
export function createProduct(body: ProductEditRequest): Promise<string> {
  return request.post<unknown, string>('/babylog/product', body);
}

/** 内置产品详情（墓碑行按不存在处理，8348） */
export function getProduct(id: string): Promise<ProductVO> {
  return request.get<unknown, ProductVO>(`/babylog/product/${id}`);
}

/** 编辑内置产品（含上下架；8349 拒绝非内置行） */
export function updateProduct(id: string, body: ProductEditRequest): Promise<void> {
  return request.put<unknown, void>(`/babylog/product/${id}`, body);
}

/** 软删内置产品（置墓碑，App 端隐藏，不可恢复） */
export function removeProduct(id: string): Promise<void> {
  return request.delete<unknown, void>(`/babylog/product/${id}`);
}
