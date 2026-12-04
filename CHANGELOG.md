# 更新日志

本文件记录 PivotOS UI / BabyLog 管理端的版本变更，格式参考
[Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。
本仓是上游 `pivotos-ui` 的 fork，未全量改名；框架侧变更沿用上游，本文件只记 BabyLog 增量与收官状态。

## [3.6.0] — 链 C · 层 2 全端 UI 重设计 · ① server 前置节点（2026-12-04）

本批次为**大升级**：版本 `3.5.1 → 3.6.0`，**跳过 3.5.2**（龙哥 2026-12-04 08:10 开工前置确认）。按 `40` §十一 第 1 条「一次升、链内不逐端升」，六仓版本字段白名单与 `CHANGELOG` 段在本节点一次升完，后续 ②~⑥ 不再逐端升。

- 契修订：`39` §11.1 ①「单一路径」与 `40` §五「仅 GET+PUT 两方法」的被取代范围，登记于 `40` 号文末追加 §十五（原文零编辑）；龙哥 23:02 门禁 ⑤ 拍「乙 · 补 sys 侧镜像端点」。
- 撞号评估：sys/app 两套 `StpLogic` 隔离的是登录态，底层 userId 同源 `sys_user.id`；复用同表、存 sys userId，不加列、不改表结构、不改 `40` §14.2 乙口径。
- 本端：① 前置节点零 ui 源码改动（ui 切管理端前缀归序列结构表 ② ui 端节点）；仅版本字段随批次一次升。
- 边界：不改 `V2.2.29` 表结构 / 不进 `SyncTable` / 19 张契约锁零改动；零真机验证、零出包、零部署、零 tag；dev 18080 / `10.0.0.7:3306` 未恢复，四步真冒烟登记为环境依赖、不写成通过。

## [3.5.1] — 链 C 首节点：外观偏好全端化 + 按账号同步（2026-12-03）

本端：外观设置抽屉 + REST 封装 + 登录拉取 + 本地缓存 + B 数据密集场景低饱和退化；按 `40` 号 §十四 甲，sys-user 下账号同步降级、仅本地生效（待龙哥综合验收裁定）。

- 服务端：新增专用表 `bl_appearance_pref`（Flyway `V2.2.29`）+ `GET/PUT /app/babylog/appearance-pref`；不进 `SyncTable`、不参与 `/sync/changes` / `/sync/push`、零 outbox、零 `bl_notice`；`user_id` 服务端按 app-user 裸 token 盖章，读侧只按当前账号单账号。
- 三皮肤 A/B/C 全端可用（默认 A）、明暗四档 `SYSTEM/LIGHT/DARK/NIGHT` 全端支持（默认跟随系统）；冲突口径「最后写入胜 + 本地缓存 + 登录拉取」；老客户端 3.5.0 及以前降级 A×SYSTEM，不报错、不弹窗、不阻塞。
- 六端（Android / iOS+Mac / Mini / TV / 后台）+ iPhone Duo 形态适配；鸿蒙随链 D 不启动、不建仓、不设计。
- 契约见 `40` 号；Phase 0 设计增补见 `01`/`02`/`03` 号文末追加与交互原型 v4（40 页 0 空）。
- 本节点零出包；测试包按门禁④另授权。

## [3.5.0] — R4 费用记录统一契约 + P1 批次开链（2026-11-30 · 开发节点 K14）

- 版本号统一 3.5.0（大升级，P1 批次目标锚点；本批一次升，链内 K15~K17 不逐节点升）。
- R4 费用记录定契约：**E2 期一 · REST 记账本**（服务端专用表 `bl_expenses` 不进 `SyncTable`、不参与 `/sync/changes`）；**19 张同步表锁保持不动**。
- Q8 标准版：品类 12 枚举 / `child_id` 可空=全家 / 小票与本地加密首版不做 / 统计复用既有页（零新图表库）/ E2 首版明确无导出 / 产品档案联动复用 3.4.0 `model`/`size`。
- Q9 金额序列化 = **JSON 字符串**（`DECIMAL(10,2)` 全业务表首次定点小数，`VISIT.cost` 的 `Double` 不可照抄）；Q5（Mini BOTTLE 三件套松绑）/ Q6（ui `POST /babylog/product`）随 P1 同批、K16 落地。
- 契约见 `独立产品规划/37-R4费用记录统一契约-2026-11-30.md`；本节点（K14）零业务代码，建表/端点/页面全部归 K15/K16，本段即 K14 留痕。
- 本仓：6 个 package.json 版本 3.5.0；Q6 的 `POST /babylog/product` 新增表单归 K16，本轮仍无 POST 端点。

## [3.4.0] — 产品档案扩展与记录关联（2026-11-29）

- 产品档案新增纸尿裤维护字段「型号 `model` / 尺寸 `size`」（可空列，老数据回退 `name`/`spec`）；内置纸尿裤补品牌·型号·尺寸，分类中文标签四端统一为「纸尿裤」。
- 奶瓶喂养编辑态支持品牌修改与就地新增产品（终裁推翻 `18` 号契约 §六「Feeding 品牌快照只读」，与 §3.4「可改品牌」对齐）；`20` 号计时五列封口绝不触碰。
- 大小便新增/编辑支持关联纸尿裤产品（`productId` + `brandSnapshot` + `specSnapshot` 三件套，沿用 `01A` 快照冗余，与 `feedings`/`medications` 逐字对齐）。
- 版本号统一 3.4.0（大升级）；server 迁移 `V2.2.22` / `V2.2.23`，**不新增同步表**，19 张契约锁不动。
- 费用记录功能本轮**仅规划**，见 `独立产品规划/34-产品档案扩展与费用记录规划-2026-11-29.md` §六，待后续统一规划批次。
- 本仓：6 个 package.json 版本 3.4.0；`ProductVO`/`ProductEditRequest` 加 `model/size`，产品页编辑表单加「型号/尺寸」两列；仍无 POST 新增端点。

## [3.3.0] — V3 全端版本统一 + 四项修复（2026-11-29）

- 版本统一到 3.3.0（monorepo 六个 package.json 同步）。
- 口径：后续所有改动只在 develop 分支；调整前先按规则升级版本号（小功能末位 +1 / 大升级中间 +1 末位归 0 / 里程碑首位 +1 需龙哥确认）。
- 本版为统一基线，未做功能删改；线上部署与对外发布仍按既有红线执行。

## [2.4.0] — V2 固定版（2026-11-19，未部署公开域名）

> **版本号固定**：六端产品版本统一为 `V2.4.0`；npm 包版本 `3.2.0` 是上游框架版本，不改。
> 生产包 `babylog-admin-ui-2.4.0.tar.gz` 由 `VITE_API_URL=https://baby-api.293242.com pnpm build` 生成
> （注意：vite 清空 `dist` 可能被沙箱批量删除守卫拦，需先移走旧 dist 再 build；判成功必须看 build 退出码）。
> 管理端生产域名部署与 V3 公开处理均未解冻；dev 联调固定本机隔离 dev 服 `18080`。

### 新增（M67-F · 产品页排序/默认数，仍归 V2.4.0）

- 内置产品页补 **排序（sortOrder）** 列与编辑字段：数字越大越靠前，四端选择列表同口径
  （服务端 M67-A 已按 `sort_order DESC, id ASC` 排序并支持维护含内置行）。
- 列表补 **默认数** 只读列：各家庭把该产品设为本类默认的偏好行聚合数
  （`ProductVO.defaultCount`，Long → string）。
- ⚠️ **必改项而非纯展示**：服务端 `ProductEditCmd.sortOrder` 是 `@NotNull`，M67-A 上线后
  旧表单不提交该字段会整单 400 校验失败；本次提交时清空按 `0` 兜底。
- 验证：`pnpm typecheck` 五包 EXIT=0；`pnpm build` `✓ built in 9.95s` 退出码 0；
  dist 反查新文案命中；`eslint` 两文件零报错。

### 修复（M53 · 验收问题修复批，仍归 V2.4.0）

- **后台能看全部数据**（用户验收问题 4）：新增 5 个只读页面
  `adminOverview / adminUser / adminFamily / adminChild / adminRecord`，
  配套 `api/babylog/adminConsole.ts`（7 个 GET）与 `packages/types/src/babylog.ts` 类型。
  覆盖账号、家庭、宝宝、记录明细（11 张表白名单）、疫苗、提醒、运营概览；
  记录明细页用标签页承载疫苗与提醒子表。
- 全部页面只读，无编辑/删除/导出按钮（婴儿健康数据属敏感个人信息）；
  概览页写明「只读·跨用户·敏感数据·操作留审计」。
- 菜单由 server `V2.2.15__babylog_admin_console.sql` 注册（5060~5064），
  component 字符串与目录名逐字一致，路由仍由后端 `/system/menu/routers` 下发后 `addRoute`。
- 验证：`pnpm -C apps/admin build` → `vue-tsc --noEmit` 零报错、`vite v7.3.6`
  `✓ 3135 modules transformed`、`✓ built in 10.31s`、退出码 0；先把旧 `dist` 移出再构建
  （避开清空 dist 的批量删除守卫）。dist 反查 5 个页面文案各命中 1 个 chunk。

### 变更（BabyLog 管理端增量）

- 新增 `apps/admin/src/views/babylog/` 五组页面：**内置产品 / 记录类型规则 / 设备管理 / 版本管理 / 意见反馈**，
  配合 `api/` 请求层与路由菜单注册（菜单字面 ID 占 5000 段）。
- **内置产品必须置空 `serverUpdatedAt` 再 `updateById`**，否则 base 通道游标失效（与服务端 M10 口径一致）。
- 内置产品 id 1~99 只从 base 通道拉、客户端拒推 8345；记录类型规则下行到客户端缓存表。

### 验证

| 项 | 结果 |
|---|---|
| `pnpm typecheck`（`vue-tsc --noEmit`，全 5 包） | **EXIT=0 零报错** |
| dev 联调 | `VITE_API_BASE_URL=http://127.0.0.1:18080 pnpm dev`，超管 `admin / admin123` |

提交 `6084610`（**`develop` 分支**，gitee `origin` + GitHub 双推）。

### 推送注意

本仓默认分支是 `develop` 不是 `master`；`origin` 挂双 push URL，`git push origin develop` 一次推两边。
GitHub 22 端口偶发不通时改用 `ssh://git@ssh.github.com:443/<org>/<repo>.git <branch>`。

## 历史批次（择要）

| 批次 | 内容 |
|---|---|
| M10 / M11 | 管理端后端能力 / 管理端前端增量落地 |
| S2+S3 | 配合服务端 PivotOS 严格整改（动态 SQL 消除、类型化存储），前端无破坏性改动 |
| M32 | 配合 D1 正服部署，管理端 dev 联调口径固定 `127.0.0.1:18080` |

## 维护约定

新增页面 / 业务模块或 packages 包时，同步更新本文件、[README.md](README.md) 的
「Monorepo 结构」「功能模块」两节及在线文档对应章节。本仓不设 `PROGRESS.md` / `ACCEPTANCE.md`，
逐批次进度统一以 [19-V2收口执行档案](../独立产品规划/19-V2收口执行档案-2026-11-18.md) 为准。

> 订正（K0 起，只读提示不回改上一行）：按 `独立产品规划/23` §五 K0 要求，本仓已补建 [PROGRESS.md](PROGRESS.md)（`??` 未跟踪、K0 授权文档改动），逐批次进度以该文件为准；上面「本仓不设 PROGRESS.md」是建表前的历史口径。

## K3 · M70 媒体存储底座 · 接入侧（2026-11-24，工作区未提交 · 未纳入版本段落）

> 本批是 `develop` 上**未提交未部署**的开发批次（M 号 M70），不新开版本号段落、不回改 `[2.4.0]` 及以上历史。逐条交付与验证见 [PROGRESS.md](PROGRESS.md) 尾章「K3 · M70」。

- **配额页**：新增 `apps/admin/src/views/babylog/mediaQuota/index.vue`（初始容量展示 + 动态调整）、`apps/admin/src/api/babylog/media.ts`、`packages/types/src/babylog.ts` 追加 `MediaQuotaVO` / `MediaQuotaAdjustRequest`（Long 全按 string）。读 `GET /app/babylog/media/quota?childId=`、写 `PUT /babylog/media/quota`（`childId` + `ownerUserId` + `adjustedBytes`）。
- **菜单权限字符登记（K2→K3 移交点）**：页面挂 `babylog:media:list` / `babylog:media:adjust`；动态路由 component 串须为 `babylog/mediaQuota/index`。**server 侧三处配套（菜单 SQL 行 / `AdminMediaController` 方法级 `@SaCheckPermission` / `AdminControllerPermissionContractTest` 纳入新 controller）不在本节点改**（K3 只改五仓），如实移交后续服务端节点。
- **验证**：`typecheck` 通过、`build ✓ built in 9.06s`、生产产物命中配额页；`dist/` 被 gitignore 忽略。
- **未做**：dev 18080 联调（无库环境）、server 侧权限字符回填、commit / push。待龙哥综合验收。

## K6-S · M76 育儿知识库 · 管理端 FAQ 维护（2026-11-25，工作区未提交 · 未纳入版本段落）

> `develop` 上**未提交未部署**的开发批次（M 号 M76），不新开版本号段落、不回改 `[2.4.0]` 及以上历史、不回改 M70 章节。逐条交付与验证见 [PROGRESS.md](PROGRESS.md) 尾章「K6-S · M76」。

- **FAQ 页**：新增 `apps/admin/src/views/babylog/kbFaq/index.vue`（分类 / 关键词筛选、列表、新增编辑、删除、来源必填、正文 2000 字上限、顶部固定免责）、`apps/admin/src/api/babylog/kb.ts`（3 端点 + 本地 VO/Cmd 类型，不改 `packages/types`）。端点 `GET /babylog/kb/faq/list`、`POST /babylog/kb/faq/save`、`DELETE /babylog/kb/faq/{id}`。
- **契约**：Long 全按 string；`enabled`/`favorited` 整数 1/0；null 键缺省、VO 字段全可选；动态路由 component 串须为 `babylog/kbFaq/index`，不改前端路由表。**server 侧菜单权限三处配套**（菜单 SQL 行 / 方法级 `@SaCheckPermission` / `AdminControllerPermissionContractTest` 纳入新 controller）按 K3 先例登记移交，本页不使用 `v-hasPermi`。
- **红线**：顶部常驻「仅供参考，不构成医疗建议，异常请及时就医」；来源必填（服务端 `8465`）+ 正文限 2000 字禁整篇搬运；禁用词 0 处用于 UI。V3 付费引导 / 虚拟支付 / 线下购买移交主会话，本页零相关代码。
- **验证**：`typecheck` 通过、`build` 通过；dev 18080 联调未跑（无库环境，如实登记）。
- **未做**：dev 18080 联调、server 侧权限字符回填、commit / push。待龙哥综合验收。

### K7 / M78 · 隐私政策改版（ui 零改动 · 2026-11-25）

- 管理端无隐私页；按门禁 C 重建生产包（正式域名 `.env.production`），域名反扫 正式 1 / 测试 0 / dev 0。未 commit / push。

### K8 / M79 · 画面云同步开关解锁（ui 源码零改动 · 2026-11-25）

- 管理端无端侧云同步 / 画面上传开关载体（`apps/admin/src/api/babylog/media.ts` 是 K3 既有配额能力），按「不越权新增页面」原则零代码改动、仅文档留痕；K8 未新增管理端端点 / 菜单 / 权限字符。
- ui `dist` 生产包未重建（六端 release 产物同口径，见 `发布包/K8-M79-画面云同步开关解锁/BUILD-LOG.md` §四待拍板）。**未 commit / 未 push**；零对外动作、不自行验收、不生成 K9 提示词。

### K16 / M84 · R4 费用记账本 · 管理端（ui · 2026-12-02，工作区未提交 · 未纳入版本段落）

> `develop` 上未提交未发版的开发批次（M 号 **M84**：写前 grep 七仓 `PROGRESS.md`/`CHANGELOG.md`，`M83` 为 K15 已占、`M84` 仅 `server` K15 段「`M83`/`M84` 0 命中」复核声明文本、非实际占用 ⇒ `36` §三 / `23A` §14.2-3 申报成立），不新开版本号段落、不回改 `[3.5.0]` 及以上历史。
- **交付**：Q6 内置产品新增表单（`createProduct` → `POST /babylog/product`，权限 `babylog:product:add`，服务端 31~90 段分配 id）；`api/babylog/expense.ts` + `views/babylog/expense/index.vue`（**sys 侧严格只读**：2 个 GET、15 列明细 + 详情 + 整数分小计、零写入/导出按钮）；`packages/types/src/babylog.ts` 加 12 品类枚举与 `ExpenseVO` / `ExpenseQuery`；K15 移交项① quota 读 URL 切管理端前缀。配套 server `V2.2.28` 菜单解封。
- **验证**：`pnpm typecheck` **5/5 Done / EXIT 0**；本批 5 文件 ESLint **0 error**（全仓 30482 errors 为既有基线债、未越权修）。
- **边界 / 纪律**：`3.5.0` 本批一次升、链内 K15~K17 不逐节点升（`36` §三），本节点**不升版本**；`bl_expenses` 是服务端专用表，不进 `SyncTable` / 不参与 `/sync/changes` / 不进 outbox，19 张同步表契约锁保持；Q9 金额恒为 JSON 字符串、端侧聚合走整数分；12 品类 / Long 全字符串 / null 键缺省 / 裸 token 无 Bearer / 8480~8483 六端文案逐字一致；零本地费用表、零迁移、零 CSV 模板列、零 `MediaUploadGate` 交集。**未 commit / 未 push**、未打 tag、未出包、未部署、未起 18080；不自行判定验收、不生成下一节点提示词。

### K17 · 3.5.0 批次收口（ui · 2026-12-02 · 不写 M 号 · 未纳入版本段落）

> 收口节点零业务代码改动，照 K12 / K13 / K14 先例不占 M 批次；M 上限 M84（K16 占）、不新申报、不升版本、不回改 `[3.5.0]` 及以上历史。逐条见 [PROGRESS.md](PROGRESS.md) 尾章「K17 · 3.5.0 批次收口」。

- **门禁**：① 现在就推 12 远端 ② 两批＋M84并入批1 ③ 开工先改回2处 ④ 留到V3统一发布收口 ⑤ 两批＋M84并入批1 ⑥ master 保持不动。
- **本仓动作**：本仓 9 项 dirty 全为 K16 产出（Q6 产品新增表单 + sys 只读费用页 + 类型 / API + 菜单解封），整体并入批2；本段随批2 提交。
- **验证**：K17 本轮真跑 server biz 422/422、契约锁 19/19、Mini 五项自测全绿、六类静态扫描全清；其余端沿用 K16 收口当期结果且代码未改。
- **纪律**：逐路径精确 `git add` + 严格断言暂存区 == 批次清单（绝不 `git add -A`）、K15/K16 两批严格分开、只推 develop 双远端 FF、master 不动、零 tag / 零强推 / 零部署 / 零对外发布；按门禁④本节点**不重出发布包**（留 V3 统一发布收口）。
- **移交**：基线噪声三项 + 环境依赖冒烟五项 + 门禁甲 / 残留 worktree / `upstream` 禁推 / 硬件支线 K11 / 采集侧整机，照单携带、不随本节点关闭。待龙哥综合验收，四问报告后即停。
