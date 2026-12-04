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


---

## 链 C · 层 2 · ① server 前置节点（M86 · 2026-12-04）

- **节点**：链 C 独立号段前缀 `C1~`（Q2A；具体编号由主会话在 `23A` §一 补行时确定，本会话不自行宣告）；序列结构表 ①「先单开一个 server 侧前置节点做完再进 ui 端节点」（Q3B）。
- **门禁 / 开工前置确认**：第一道开工门禁已闭合（`23A` §23.7~§23.10）。龙哥 12-04 08:10 三项确认 = ① 升 **3.6.0、跳过 3.5.2**；② 环境未恢复、四步真冒烟登记为环境依赖；③ 撞号评估「照此继续，不停」。
- **M 号**：**M86**。写号前真跑 grep 六仓 + 第七仓 `PROGRESS.md`：六仓各 1 处 `M85` 均为 K17「版本残留 M85+ 0」自指噪声、非占用，`M86+ = 0`，第七仓 `BabyLog-Sentinel` 无 `PROGRESS.md` ⇒ 申报成立；M 上限由 `M85` 推进为 `M86`，后续链内节点从 `M87` 起。
- **基线 HEAD**（开工实读、未 commit）：server `678c669` / Android `fb3a2df` / iOS `b700115` / Mini `ee2c3d0` / TV `0338f83` / ui `b9d8c35`；六仓全 `develop`、`staged=0`、`tag@HEAD=0`。
- **三项交付物**：① `40` 号文末追加 §十五（原文 367 行零编辑，按 §十 三列体例登记「`39` §11.1 ① 单一路径」「`40` §五 仅 GET+PUT 两方法」被取代范围 + 撞号实读评估 + 落地边界）；② server 新增 `AdminAppearancePrefController`（类级 `@SaCheckLogin(StpSysUtil.TYPE)`、管理端前缀 `/babylog/appearance-pref`、复用同一 `AppearancePrefService` 与 `bl_appearance_pref` 同表、`user_id` 存 sys userId、GET 无行/脏值降级 A × SYSTEM 且不落库、PUT 两字段必填整条覆盖、非法枚举 `1001`、未认证 `1002`、不带尾斜杠、零方法级权限字符）；③ 新增 `AppearancePrefSysControllerContractTest`（10 条）+ 契约锁断言。
- **版本**：按龙哥确认**一次升完** `3.5.1 → 3.6.0`（跳过 3.5.2）：server **56** 处 pom `<version>`、ui **6** 个 `package.json`、Android `versionName 3.6.0 / versionCode 11→12`、TV `versionName 3.6.0 / versionCode 7→8`、iOS `BabyLog.xcodeproj/project.xcproj` 三处 `MARKETING_VERSION=3.6.0`（`CURRENT_PROJECT_VERSION` 恒 1 不动）、Mini `APP_VERSION=3.6.0`、六仓 `CHANGELOG.md` 各追加 `## [3.6.0]` 段；后续 ②~⑥ 不再逐端升（`40` §十一 第 1 条）。`babylog-dependencies/pom.xml` 的 mybatis-plus `3.5.17/3.5.15` 与 ui `pnpm-lock.yaml` 的 `diagram-js-direct-editing@3.5.1` 为第三方版本，精确标签替换、零误伤。
- **验证（本节点真跑，逐条带数字）**：Maven reactor `clean install -DskipTests` **BUILD SUCCESS**（3.6.0，`.m2` 产出 `babylog-plugin-biz-3.6.0.jar` 且含 `AdminAppearancePrefController.class`）；server biz **456/0/0/0**（基线 446 + 新增 10；`AppearancePrefSysControllerContractTest` `tests=10 errors=0 skipped=0 failures=0`）；ArchUnit `P0ArchitectureTest` **24/0/0/0**（5 `@ArchTest` + 19 `@Test`，admin-server 模块合计 54/0/0/0，新增 sys Controller 过 A11、`ANONYMOUS_ENDPOINTS` 无需新增登记）；`SyncTable.values()` **19** / `SyncViewRegistry.syncSpecs()` **19**（契约锁断言仍 19）；app 侧 `BabyLogAppearancePrefController.java` `git diff` **0 行**；`AppearancePrefH2Test.java` `git diff` **0 行**（同一张表、夹具无需改）；`40` 前 367 行章节锚点逐字未动（§十 286 / §十一 303 / §十四 338 / 14.3 362 / 第 367 行原文），仅文末新增 §十五；server 仓未跟踪文件仅 2 个新 java（Controller + 测试）。
- **撞号评估（实读结论，不改写终裁）**：`StpSysUtil.TYPE="sys-user"` / `StpAppUtil.TYPE="app-user"` 两套 `StpLogic` 隔离的是 Token / 会话 / 登录态，底层 userId **同源 `sys_user.id` 单一雪花序列**（App 端 `UserAccountLocalFacade.createAccount()` 写入的也是 `SysUser`）；同一自然人两端 `user_id` 相同、`UNIQUE(user_id)` 下天然共享 `bl_appearance_pref` 同一行（最后写入胜，`40` §6.2），不会撞到无关第三人；本表按单账号读、不走 `visibleUserIds`，不存在 `AdminMediaController` 先例的归属污染面 ⇒ **不要求改表结构（不加命名空间列）、不要求改 `40` §14.2 乙口径**，按原口径实现；该结论经龙哥「照此继续，不停」确认。
- **Q4B (g) 重判（如实登记，不自行裁定、不做形式消项）**：取乙后后台 ui 不再走 `40` §十四 甲 的 sys-user「吞 1002、同步永久不生效」降级；12-03 日志 202 行「四端」= TV / Android / iOS / Mini（app-user 原生端），后台 ui 单列「sys-user 取甲」。⇒ (g) 前半「四端 1002 路径分叉是否均符合 U2 原意」**前提未变**（本节点零六端源码改动），结论沿用上一节点如实登记、不写成通过；后半「是否均未横移 `40` §十四 降级」因取乙后该降级不再在后台端发生，比较基准消失、**前提已变**，需龙哥重新定性。本节点只登记「已触发重判 + 前提分析」，**结论留龙哥综合验收裁定**。
- **未过 / 遗留（如实登记，不写成通过、不随本节点自动关闭）**：dev 18080 / `10.0.0.7:3306` 未恢复（`http_code=000`、`curl_exit=7`、监听 0 行、MySQL CLOSED/UNREACHABLE），四步真冒烟未跑、登记为环境依赖；Mini `tests/appearance-pref-selftest.js` 真跑 **15 passed + 1 FAIL**（`APP_VERSION 为 3.5.x 语义化版本` 正则，由 3.6.0 升级直接触发、**非代码回归**；本节点严守「零 Mini 源码改动」，未改测试正则，留待 ③ Mini 端节点放宽为 `\d+\.\d+\.\d+`，也符合其注释「不钉死具体值」原意）；`23A` §一 链 C 表行按 Q2A 仍由主会话补（本会话不建行、不自行宣告编号、「已验收 / 验收结论」两列不填、§三 不追加流水），本行 5 列候选值见四问报告；§23.5 遗留与 §23.10 未消项按 `23` §2.4 第三行默认并入后续节点；Q5B 硬边界（02 §7.7 页面 ID 表修订归后续 ui 端节点、`01` §9 不可动清单零改动）照带不触碰。
- **边界**：零 ui / Mini / TV / Android / iOS / Mac 源码改动（版本字段白名单除外）；`V2.2.29` 表结构 / 不加列 / 不进 `SyncTable`；19 张 `SyncTable` 契约锁零改动；零真机验证 / 零模拟器代跑 / 零出包 / 零部署 / 零 tag / 零强推 / 未推 upstream / master 未动；`server application-test.yml`（Q4 有意 dirty）与 Android `?? .kotlin/` 为 §23.9 显式排除项，保留工作区、不回滚 / 不暂存 / 不进 commit；commit + push 时点归龙哥一句话（`40` §十三 / `26` #4「便可」授权而非强制），本会话未执行任何 git 写操作。
- **状态**：龙哥 2026-12-04 08:31「**验收通过**」（按 `23` §2.4 第一行 = 综合验收通过，无打回、无附带条件；节点会话如实登记，非自行判定）。本会话为节点执行会话，`23A` 两列由主会话填；四问报告后即停、不生成 ②~⑥ 任何链内节点提示词、不自行裁定 (g) 与开工前置确认项。
