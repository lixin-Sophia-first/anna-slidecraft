# Slidecraft · AI 演示工作台

一个运行在 Anna 平台上的 PPT 制作 App。用户先确认大纲，再生成页面；内容、图表和主题都可以继续改，最终导出原生可编辑的 PPTX。

## 运行

需要 Node.js 22+。本仓库锁定 npm 依赖，运行：

```bash
npm ci
npm run build
npm test
npm run validate
```

### 本地编辑与导出（不调用 AI）

```bash
npm run serve
```

打开 http://localhost:8080 ，点击“查看示例”。可以直接编辑页面文字、排序/复制/删除页面、添加页面、修改图表数据和类型、切换主题、导出 PPTX。示例内容是预置数据，不会伪装成 AI 生成结果。

### 使用 Anna 真实 AI

```bash
npx anna-app login --host https://staging.anna.partners
npx anna-app dev
```

按 CLI 提示完成账号授权。开发模式可能还需要先在账号下创建此 App；以当前 CLI 的输出为准。开发运行时需要 uv，参考 Anna 官方 quickstart。不要将账号令牌写进源码或提交到 GitHub。

在平台安装并打开 App 后，App 会从官方 SDK 路径加载 `AnnaAppRuntime`，通过 `anna.llm.complete` 生成大纲与幻灯片。不使用外部模型密钥，不启动额外后端。

## 功能与使用流程

1. 填写主题、受众、3–8 页、中文或英文，可附带最多 6000 字材料。
2. 点击“生成大纲”，这一步调用一次 Anna AI。
3. 修改大纲标题和要点，确认后生成幻灯片，再调用一次 AI。
4. 点击页面文字直接编辑。支持三种主题、页面复制/删除/排序，以及最多 12 页。
5. 在“图表数据”中输入真实数据，每行“标签,数值”，最多 8 行；可切换柱状图、折线图、饼图。
6. 可对单页提出 AI 修改要求，仅替换该页文本，已有图表数据保持不变。
7. 导出 PPTX，或导出 JSON 备份供后续导入。

## 技术实现

- 原生 HTML/CSS/ES modules；静态 SPA bundle，manifest schema 4。
- Anna Host SDK：`llm.complete`、`storage.get/set`、`files.upload_init/upload_finalize/download`。
- PptxGenJS：在浏览器中生成 PPTX，文字为文本框，图表带原生图表 XML 和内嵌 Excel 数据表。
- 平台导出采用 APS 上传与宿主下载，避免 iframe 下载限制；独立本地页面使用 Blob 下载。
- 草稿本机即时缓存、Anna 延迟保存。生成失败不会覆盖现有演示，AI 请求不自动重试，避免重复扣费。
- AI 只返回结构化 JSON；校验页数、标题、图表数据，渲染通过 DOM textContent，不注入模型生成 HTML。

## 额度控制

默认 5 页，限制为 3–8 页。大纲输出上限 2200 tokens、整份内容 6000 tokens、单页修改 1600 tokens，关闭额外 reasoning。这里的 token 上限不等于固定 CU 消耗，实际额度由 Anna 的模型和计费决定。失败需要用户主动重试，不会后台反复调用。编辑、主题切换与导出不调用 AI，但导出会使用平台文件存储。

## 验证与交付状态

2026 年 12 月 14 日，v0.1.1 已上传 staging、安装并提交审核，状态为 `pending_review`。

- 平台真实调用 Qwen3.8 Flash，完成三页咖啡店演示的大纲与内容生成。模型列表由平台读取，显示价格并可切换；不会修改用户账号的全局模型设置。
- 平台界面已验证直接修改文字、缩略图同步、添加 8/12/5 分钟图表和跨版本恢复草稿。
- `npm test`：5 项通过，覆盖 AI JSON 格式与页数、非法图表数据、文件名，以及 3 个主题 × 3 类原生图表的 PPTX 结构。
- `npm run validate`：Anna CLI 严格校验通过。示例 PPTX 位于 `examples/Slidecraft示例.pptx`。
- 平台 PPTX 导出已触发，但测试浏览器在下载后无法继续读取页面，因此此次平台下载是否成功尚未确认。自动测试已验证生成文件包含原生文字、图表和内嵌数据表。
- GitHub 源码仓库：https://github.com/lixin-Sophia-first/anna-slidecraft 。审核通过和商店公开可用尚未验证。

## 发布到 staging

确认自己的账号已验证邮箱，并开通开发者权限：

```bash
npx anna-app login --host https://staging.anna.partners
npx anna-app apps publish --account https://staging.anna.partners
npx anna-app apps submit-review xinli-slidecraft --account https://staging.anna.partners
npx anna-app apps status xinli-slidecraft --account https://staging.anna.partners
```

`apps publish` 创建草稿与不可变版本，不等于审核通过或商店上线。审核后才可 release；按题面，提交审核后无需等待通过即可提交笔试表单。若 slug 已占用，在首次发布前修改 app.json 的 slug。

App name：**Slidecraft · AI 演示工作台**  
已登记 slug：**xinli-slidecraft**

公开开发者名称：**xinli-sophia**；App ID：**356**；审核版本：**0.1.1**

GitHub 仓库：https://github.com/lixin-Sophia-first/anna-slidecraft

## 已知边界

- 当前只接受粘贴文本，不解析 PDF，不联网检索，不自动生成配图。
- 无实时协作；撤销历史仅保留在当前页面会话。
- 图表每张幻灯片一张、单系列、非负数据。折线图与柱状图均支持全零值；饼图不接受全零值。
- 预览与 PowerPoint 的字体和换行可能有差异，交付前应使用实际目标软件检查。
- 不替代事实核验。生成内容需要人工检查，尤其是数字和业务结论。

## 目录

- `bundle/`：平台上传的静态资源，包含 SDK 接入和本地 PPTX 导出组件。
- `manifest.json`：平台运行清单。
- `app.json`：商店展示信息和计划 slug。
- `tests/`：校验及导出测试。
- `examples/`：示例项目与 PPTX。
- `scripts/build.mjs`：从锁定 npm 依赖更新导出组件。

第三方组件 PptxGenJS 使用 MIT 许可，完整说明随 bundle 一起保留在 vendor/ 中。本项目未默认授予开源许可证；上传前可自行决定授权方式。
