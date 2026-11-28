# Edgecase Planner 案例维护

更新于 2026-11-28。页面源码见 [edgecase-planner.astro](../../src/pages/work/edgecase-planner.astro)，公开版本见 [正式案例页](https://xie-qingyu-portfolio-2026.pages.dev/work/edgecase-planner/)。

| 章节 | 证据与维护要点 |
| --- | --- |
| 批量下载起点 | 使用 `EdgecaseDemo.astro` 展示跨页选择、打包反馈和取消后的恢复。分页示意每页 3 项，原后台每页 10 项。 |
| 设计前后检查 | 航线评审使用 `flight-picker.png` 和 `flight-summary.png` 两张原设计稿。物业投诉使用 `complaint-form-compare.png` 对照原版与提案。 |
| 巡查计划视图取舍 | 站内 HTML 示意对照参考系统的「排期／记录」与本案的「未完成／已完成」。任务、日期和数值为示意。窄屏需保留带任务和状态的示例日期。 |
| 实证与边界 | Arco 公开分步表单保留三张截图、实际操作记录和官方入口。上传与预审小例用于说明如何按操作拆分提问。 |

图片位于 `public/projects/edgecase-planner/`。旧地图截帧、录屏和字幕留作早期版本材料。历史章节链接 `#direction`、`#method`、`#flight`、`#evolution`、`#arco` 和 `#boundary` 指向新版对应内容。

## 事实与交付核对

- **现实题材检查。** 飞行计划已确认单计划单航线，互斥单选为评审建议，正式环境的实施状态待核对。投诉页的调整属于提案。巡查计划画面展示信息架构取舍。Arco 只用于公开页面操作和规则回查。29 项自动测试是 Skill 的规则资产与格式检查记录，参见[规则与证据复核](edgecase-metrics-rewrite-2026-10-15/REWRITE.md)。
- **修订复核。** 按[案例验收指标](../../PRODUCT.md#改写验收指标)核对首屏和四节。首屏交代方法的来源与两个使用时机。第二节分别给出 Plan 与 Review 的输入、已知条件和设计动作。日历对照说明任务字段与操作怎样影响信息架构。末节区分链接格式与操作拆分两次修订，保留回查方式、本人负责的判断及 AI 执行范围。
- **配套文本扫描。** 核对目录、旧章节锚点、对照说明、图片替代文本和官方链接。桌面检查成对的架构图，手机检查顶部页签、任务示例和状态。相关浏览器回归见 `tests/portfolio.spec.ts` 与 `tests/submission-polish.spec.ts`。

本轮基础测试 7 项、静态构建 7 页和浏览器回归 168 项均通过。
