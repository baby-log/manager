import type { MediaQuotaAdjustRequest, MediaQuotaVO } from '@pivotos/types';
import { request } from '../request';

/**
 * BabyLog 媒体容量配额（K3 / M70 接入侧；服务端底座见 K2/M69 `docs/media-endpoints-M69.md` §二）。
 *
 * 读写端点统一走管理端前缀，逐字对齐端点签名、不得漂移（K16 移交项已落地）：
 * - 读：`GET /babylog/media/quota?childId=`（管理端前缀，类级 sys 鉴权；K15 补遗新增的只读端点，
 *   走 `MediaQuotaService.peek()`，只读不惰性建行，避免 sys userId 写进配额行污染 App 侧归属）
 * - 写：`PUT /babylog/media/quota`（管理端前缀，类级 sys 鉴权）
 *
 * 历史口径（K15 及其之前）：读一度挂在 App 前缀 `/app/babylog/media/quota` 下，与管理端
 * sys-admin 登录态存在鉴权张力；K15 补遗已在服务端补齐 sys 侧只读端点，K16 本节点把 ui 读 URL
 * 从 app 前缀切到管理端前缀，张力消解。App 端点 `GET /app/babylog/media/quota` 保留给四端，不动。
 *
 * 全局契约坑：所有 Long 出/入站是**字符串**（雪花 id / 字节数），adjustedBytes 可空缺键要容忍；
 * `user_id` 服务端按 token 盖章，写侧 `ownerUserId` 仅在「行尚不存在」时用于建行，已存在行保留原值。
 * 错误码：8424 配额已满、8425 参数非法（adjustedBytes < 0）。
 *
 * 边界：V3 前零画面数据；配额页只读写容量，不承载任何媒体文件/画面数据。
 */

/** 读宝宝配额（初始 / 调整后 / 已用 / 剩余）。 */
export function getMediaQuota(childId: string): Promise<MediaQuotaVO> {
  return request.get<unknown, MediaQuotaVO>('/babylog/media/quota', {
    params: { childId },
  });
}

/** 后台动态调整容量（只写 adjustedBytes；已存在行保留原 user_id）。 */
export function adjustMediaQuota(body: MediaQuotaAdjustRequest): Promise<MediaQuotaVO> {
  return request.put<unknown, MediaQuotaVO>('/babylog/media/quota', body);
}
