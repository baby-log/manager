# ui · PROGRESS

> 本仓此前无 `PROGRESS.md`（批次流水散见 `CHANGELOG.md` 与工作区日志）。按 `独立产品规划/23` §五 K0 要求，自本节点起建立进度台账，首条即基线锚点。

## K0 · 基线锚点（2026-11-23 · 节点制起点）

- 本地基线 tag `babylog-v2.4.1` → `c6112fb`（当前 HEAD / `develop`）；六仓同名、仅本地、未 push、不占 M 批次；上游 `v2.5~v3.2` 框架历史 tag 未动。本行属 K0 授权文档改动，未 commit。

## K3 · M70 媒体存储底座 · 接入侧（2026-11-24，工作区未提交）

- **节点 / 范围**：K3，M 号 **M70**（写前 grep 六仓 PROGRESS `M70` 占用 0）。只改 Android/iOS/Mini/TV/ui 五仓，**server 仓不动**（底座 K2 已验收 `43a35e4`）。
- **交付（ui）**：新增配额页 `apps/admin/src/views/babylog/mediaQuota/index.vue`（每宝宝**初始容量展示** + 后台**动态调整**）、API `apps/admin/src/api/babylog/media.ts`、类型 `packages/types/src/babylog.ts` 追加 `MediaQuotaVO` / `MediaQuotaAdjustRequest`（Long 全按 string）。
- **端点**（逐字对齐 `docs/media-endpoints-M69.md`）：读 `GET /app/babylog/media/quota?childId=`、写 `PUT /babylog/media/quota`（字段 `childId` + `ownerUserId` + `adjustedBytes`；已存在行服务端保留原 `user_id`）。不硬编码 `/api` 或域名（沿用 `request` 实例 `apiBase`）。组件显式 import Element Plus（`ElDialog` 等），不依赖全局自动注册。
- **动态路由**：`import.meta.glob('../views/**/*.vue')` 按 `component` 字符串装载 ⇒ 后端菜单 component 必须是 **`babylog/mediaQuota/index`**（与目录逐字一致），新增页面无需改前端路由表。

### 管理端菜单权限字符登记（K2→K3 移交点）
- 配额页按钮挂 `v-hasPermi` 权限字符 **`babylog:media:list`**（查询）/ **`babylog:media:adjust`**（调整），这是 K3 在 ui 侧登记的**字面量常量**。
- **server 侧三处配套不在本节点改（红线：K3 只改五仓）**，如实移交后续服务端节点：① `V2.2.15__babylog_admin_console.sql` 风格菜单行（component=`babylog/mediaQuota/index`、perms 用上面字符）；② `AdminMediaController` 目前是类级 `@SaCheckLogin(type=StpSysUtil.TYPE)`，**无方法级 `@SaCheckPermission`**；③ `AdminControllerPermissionContractTest` 硬编码只遍历 5 个历史 controller（`AdminProductController`/`AdminDeviceController`/`AdminAppVersionController`/`AdminFeedbackController`/`AdminRecordTypeRuleController`），**不含 `AdminMediaController`**，新增权限字符后需把它纳入遍历清单。

### 验证
- `pnpm --filter @pivotos/admin typecheck` **通过**；`pnpm --filter @pivotos/admin build` **`✓ built in 9.06s`**；生产产物 `dist/assets/*.js` 命中 `babylog:media:adjust` / `/babylog/media/quota`，证明配额页被 `import.meta.glob` 收进 bundle。`dist/` 被 `.gitignore` 忽略、未跟踪，工作区无生成物残留。

### 边界
- 未做：dev 18080 联调（本机 18080/3306 无监听）、菜单 SQL / 注解 / 契约测试回填（server 侧，见上）、真机点按。**未 commit / 未 push**，报告后即停待龙哥综合验收。

## K6-S · M76 育儿知识库 · 管理端 FAQ 维护（2026-11-25，工作区未提交）

- **节点 / 范围**：K6-S（服务端 KB/RAG 底座节点；ui 侧只做管理端 FAQ 维护页），M 号 **M76**（写前 grep 六仓 PROGRESS `M76` 占用 0、全局上限 M75）。只改 ui 仓；基线 HEAD `7fb174e`（本会话实测）。
- **交付**：新增 `apps/admin/src/views/babylog/kbFaq/index.vue`（分类 / 关键词筛选、列表、新增编辑、删除、来源必填、正文 2000 字上限、顶部固定免责）+ `apps/admin/src/api/babylog/kb.ts`（`listKbFaq` / `saveKbFaq` / `deleteKbFaq` + 本地 `KbFaqVO` / `KbFaqSaveCmd` 类型）。**不改 `packages/types`**，增量只落 `views/babylog/` 与 `api/babylog/`。
- **端点**（逐字对齐 `server/babylog-plugins/babylog-plugin-biz/docs/kb-endpoints-M76.md`）：`GET /babylog/kb/faq/list`、`POST /babylog/kb/faq/save`、`DELETE /babylog/kb/faq/{id}`；类级 `@SaCheckLogin(type=StpSysUtil.TYPE)`，沿用管理端登录态。不硬编码 `/api` 或域名（沿用 `request` 实例 `apiBase`）；Element Plus 组件全部显式 import。
- **全局契约**：所有 Long（id）字符串；`enabled` / `favorited` 整数 1/0 绝不发 true/false；null 键缺省、VO 字段全可选；`source` 必填（服务端 `8465`）。
- **红线（`10` §4.1）**：页面顶部常驻固定免责「仅供参考，不构成医疗建议，异常请及时就医」（与服务端问答响应同一句）；来源必填 + 正文限 2000 字禁整篇搬运；禁用词 0 处用于 UI。
- **动态路由**：后端菜单 component 串必须逐字为 **`babylog/kbFaq/index`**（`permission.ts` 用 `import.meta.glob` 装配），本页不改前端路由表。菜单行 / 方法级 `@SaCheckPermission` / `AdminControllerPermissionContractTest` 三处配套按 K3 先例登记到「遗留与移交」，本页**不使用 `v-hasPermi`**（靠菜单可见性控制访问）。
- **额度参数**：`KB_QA` 免费次数不在本页维护，走「系统工具 - 参数设置」的 `babylog.ai.quota.kb_qa.limit`（`sys_config`），改完实时生效。V3 购买引导 / 虚拟支付 / 线下购买**移交主会话**，本页零相关代码。
- **验证**：`pnpm -C ui run typecheck` **通过**、`pnpm -C ui run build` **通过**（生产产物含 FAQ 页）；dev 18080 联调**未跑**（本机 18080/3306 无监听，如实登记、不伪造）。
- **边界**：未做 dev 18080 联调、server 侧菜单权限三处配套回填；**未 commit / 未 push**，报告后即停待龙哥综合验收。

### K7 / M78 · 隐私政策改版（ui 源码零改动 · 2026-11-25）

- 管理端无隐私政策页面；按门禁 C 从干净 worktree 重建生产包（补 `.env.production` 的 `VITE_API_URL=https://baby-api.293242.com`，构建期本地文件不落仓）：`UI_EXIT=0`、`✓ built in 30.29s`。
- dist 221 文件、域名反扫：正式 1 / 测试 0 / dev 0。产物 `发布包/K7-M78-隐私政策改版/ui/babylog-admin-ui-2.5.1-K7-M78.tar.gz`。
- **未 commit / 未 push**；部署归龙哥。

### K8 / M79 · 画面云同步开关解锁（ui 源码零改动 · 2026-11-25）

- **零代码改动**：`apps/admin/src/api/babylog/media.ts` 是 K3/M69 既有的媒体配额 / 附件能力，管理端**没有端侧云同步开关或画面上传开关载体**；按 `23` §2.2 红线 1「不改范围外文件 / 不越权新增页面」，本节点不新增页面、不改现有配额页，仅做文档留痕。
- **K8 范围核对**：开关解锁发生在 server + 四端（Android / iOS / Mini / TV），服务端媒体端点与 `bl_media_file` / `bl_media_quota` 专用表语义零改动 ⇒ 管理端无适配点；K8 也未新增任何管理端端点、菜单或权限字符。
- **产物**：ui `dist` 生产包**未重建**（与六端 release 产物同口径，三条原因与三个待拍板口径见 `发布包/K8-M79-画面云同步开关解锁/BUILD-LOG.md` §四）；静态站 6 页 HTML 由 Android 单一源生成、与 ui 无关。
- **状态**：待龙哥综合验收；**未 commit / 未 push**；零对外动作（部署 / 1Panel 上传 / 4G 自测 / 商店字段 / 真机安装 / push 全归龙哥）；不填 `23A` 验收结论列、不自行判定验收、不生成 K9 提示词。

### K13 · V3 全量补齐统一契约 + 第七仓基线（ui 基线留痕 · 2026-11-28）

- **本仓零改动**：K13 为框架级零业务代码节点（同 K12 先例、**不写 M 号**，`33` §四），本仓源码 / 配置 / 版本字段 / 权限清单 / 隐私物料**零改动**，仅按 `23` §三 追加本段基线留痕。
- **基线实读（开工 + 收尾）**：`ui` 分支 `develop`、HEAD `96eb006`，与 `33` §九基线逐字一致；staged 全 0、dirty 0、无 `babylog-v3*` tag；12/12 远端 develop == 本地 HEAD、12/12 master 未动（第七仓另论：本地 `git init -b master`、0 commit、remote 空）。
- **门禁 (b) 两处 test 临时改动**：不涉及本仓（在 iOS `BabyLog/Network/HTTPClient.swift` + Mini `utils/config.js`），已按门禁 b=甲 精确改回、两仓各 0 dirty；本仓零残留。后续任何 V3 commit 仍须先排除或改回、绝不 `git add -A`、禁止把 test 域名提交进 develop / master（`32` §三.2）。
- **节点交付（仓外）**：`独立产品规划/32-V3全功能统一契约.md`（14 节，含 `33` §4.3 22 行「A5 起未做功能→节点」映射表 + §3.1 六类「保留、依据」）；第七仓 `BabyLog-Sentinel/` 本地骨架 9 文件（`git init` + README/PROGRESS/CHANGELOG/.gitignore + 最小 Android 占位工程；零业务代码 / 零 SDK / 零摄像头·麦克风权限 / 零模型权重 / 零 commit·push）；gitee + GitHub 双远端空仓未建好 → 登记「远端待关联」，AI 不代建、不 push。
- **边界 / 红线**：不改六仓源码内容、不接摄像头·麦克风、不引第三方 SDK、不自训模型、不预先定硬件 BOM、不 commit / 不 push / 不 merge / 不打 tag / 不出包·部署 / 不碰正服·测试环境·数据库 / 不起 18080 / 不跑冒烟 / 不改版本字段 / 不改隐私政策单一源；不填 `23A`「已验收 / 验收结论」两列、不自行判定验收、不生成 K14 及任何后续提示词；不编辑 `22`~`31`/`33`/`23` 正文/`24` 归档原文。
- **状态**：待龙哥综合验收；`28` §九 九项 + K0~K12 累积遗留 + 环境依赖冒烟照单携带、不随本节点关闭（按 `33` §4.3 分别落 K21 / K23 发布收口 / 龙哥）。报告后即停；通过后主会话才按 `23` §2.5 生成 K14 提示词。

### K16 / M84 · R4 费用记账本 · 管理端（ui · 2026-12-02，工作区未提交）

- **节点范围**：K16「四端 + ui · REST 封装 / 录入页 / 列表 / 统计 + Q5/Q6/E7」；本仓只做管理端（sys 侧）与类型单一源。
- **Q6 新增内置产品**：`api/babylog/product.ts` 加 `createProduct()` → `POST /babylog/product`；`views/babylog/product/index.vue` 加「新增内置产品」按钮（`v-hasPermi="'babylog:product:add'"`）+ 表单 + `isEdit` 分叉；产物恒 `is_builtin=1`、id 由服务端在 31~90 预留段单调分配。
- **sys 侧只读费用页（关键裁定）**：新建 `api/babylog/expense.ts`（仅 `page` / `detail` 两个 GET）与 `views/babylog/expense/index.vue`（12 品类 / 月份 / 宝宝筛选、15 列明细、详情弹窗、本页金额小计）。`AdminExpenseController` 只有 2 个 GET、`V2.2.27` 菜单明写「不提供新增/编辑/删除/导出」⇒ **严格只读、零写入按钮**；小计按整数分累加规避 Q9 尾差。
- **类型**：`packages/types/src/babylog.ts` 加 `EXPENSE_CATEGORIES`（12 值 + 中文标签）/ `ExpenseVO` / `ExpenseQuery`。
- **K15 移交项①**：`api/babylog/media.ts` 读 quota URL 由 `/app/babylog/media/quota` 切到管理端前缀 `/babylog/media/quota`；`views/babylog/mediaQuota/index.vue` 注释同步订正。
- **配套 server**：`V2.2.28__babylog_expense_menu_visible.sql` 把 5080 菜单 `visible` 翻回 0（不改 `V2.2.27` checksum）。
- **验证（真跑）**：`pnpm typecheck` **5/5 workspace 全 Done、EXIT 0**；本批 5 个新增/修改文件单独 ESLint **0 error**（全仓 30482 errors 为 demo/generator 等既有基线债，未越权修）。
- **边界 / 纪律**：`3.5.0` 本批一次升、链内 K15~K17 不逐节点升（`36` §三），本节点**不升版本**；`bl_expenses` 是服务端专用表，不进 `SyncTable` / 不参与 `/sync/changes` / 不进 outbox，19 张同步表契约锁保持；Q9 金额恒为 JSON 字符串、端侧聚合走整数分；12 品类 / Long 全字符串 / null 键缺省 / 裸 token 无 Bearer / 8480~8483 六端文案逐字一致；零本地费用表、零迁移、零 CSV 模板列、零 `MediaUploadGate` 交集。**未 commit / 未 push**、未打 tag、未出包、未部署、未起 18080；不自行判定验收、不生成下一节点提示词。

### K17 · 3.5.0 批次收口（ui · 2026-12-02 · 不写 M 号）

> 收口节点零业务代码改动，照 K12 / K13 / K14 先例**不占 M 批次**；M 上限 **M84**（K16 占），本节点不新申报、不升版本（`3.5.0` 本批一次升）。本章为纯文末追加，上文历史原文一字未改。

- **门禁 6 项答案原文（龙哥开工拍板）**：① **现在就推 12 远端**；② **两批＋M84并入批1**；③ **开工先改回2处**（09:22 test 打包临时地址 Mini `utils/config.js` / iOS `HTTPClient.swift`，已逐字节改回 develop HEAD、`cmp` 一致、`git diff` 空）；④ **留到V3统一发布收口**（`35` §八步骤 7 与 `26` #3 口径差以 `26` #3 优先，本节点不出包）；⑤ **两批＋M84并入批1**（server `PROGRESS.md` / `CHANGELOG.md` 的 M84 段并入批1）；⑥ **保持不动**（master 只登记、不合并、不 push）。新增⑦ 两处临时地址处置并入③。
- **本仓动作**：本仓 9 项 dirty 全为 K16 产出（Q6 产品新增表单 + sys 只读费用页 + 类型 / API + 菜单解封），整体并入批2；本段随批2 提交。
- **提交纪律**：逐路径精确 `git add` + 严格断言「暂存区 == 批次清单」，**绝不 `git add -A` / `git add .`**；K15 未提交 14 行与 K16 本节点 15 行严格分批；只推 develop 双远端 FF（显式 URL、GitHub 走 `ssh://git@ssh.github.com:443`）、零强推、master 不动、`upstream` 禁推、失败不重试不换通道、零 tag / 零部署 / 零对外发布；`35` §八步骤 7「七仓 0 剩余」。
- **验证（K17 本轮真跑）**：server biz **422/422**（0 failures / 0 errors / BUILD SUCCESS）；契约锁 `SyncTable` 19 / `SYNC_SPECS` 19 / `hasSize(19)` 9 文件 / `bl_expenses` 未进 `SyncTable`；Q9 `DECIMAL(10,2)` + 各端整数分定点；隐私双开关默认关（Mini `allowed:false` ×3 / TV `cloudSyncEnabled=false`）；8480~8483 在 server / Android / iOS / TV / Mini 各 4 条逐字一致；端点 app `/app/babylog/expense` + sys `/babylog/expense` 一致；版本残留 M85+ 0 / 旧 3.4.x 0 / 3.5.0 不升；域名反扫业务源码零测试域名污染（命中全为历史文档 / 注释 / 既有 dev 脚本）；Mini 自测 **13/13 + 8/8 + 12/12 + 17/17 + 主包 515.8 KiB / 134 文件 PASS**。ui / Android / iOS / TV 编译与单测**沿用 K16 收口当期真跑结果且 K17 代码零改动**（ui typecheck 5/5、Android 12/12·全量 582、iOS BUILD SUCCEEDED·14/14、TV 13/13·全量 256/256），注明口径、不伪造重跑。
- **未过 / 移交（如实登记，不写成通过）**：ui 全仓 `pnpm lint` 30482 errors、`babylog-starter-job` 3 个 `RetentionJobWiringGuardTest`、iOS 2 个离屏渲染测试（均为既有基线债，只登记不修）；环境依赖冒烟 dev 18080 / COS / xxl-job / K4 五项构造事件 / K5 AI 冒烟按 K2~K16 先例移交龙哥库环境补跑；门禁甲 master 合并方式 / 残留 worktree / `upstream` 禁推 / 硬件支线 K11 / 采集侧整机（K17 验收后另立、不预占号）照单携带。
- **状态**：待龙哥综合验收；`23A` K17 行只填 5 列（状态 `待验收` / 会话日期 / M 号 / 基线 HEAD / 遗留与移交），验收两列留 `—`；四问报告后即停，不生成 K18 及以后任何提示词。
