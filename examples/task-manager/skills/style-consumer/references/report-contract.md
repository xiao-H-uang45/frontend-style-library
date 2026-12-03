# 消费计划与报告

## 实现前 consumption-plan.json

记录 schemaVersion、business、requirements[]、criticalInteractions[]、style{id,version,path,status,acceptanceScope}、componentNeeds[{need,componentId,componentVersion,reason}]、applicableExistingKinds[]、businessOnly[]、missingCapabilities[]。分母冻结后保留，不因实现选择缩小。

## 实现后 consumption-report.json

记录 consumedStyle{id,version}、components[{id,version,sourcePath,consumedPath,sha256}]、copiedStyleFiles[] 哈希、reuse{denominatorScope,applicable,reused,ratio}、tokenAudit{files,eligible,tokenized,coverage,exemptions}、duplicateImplementations[]、assets[{path,source,license,evidence}]、interactions[{id,status,evidence}]、visual{screenshots,viewports,issues,humanAcceptance}、businessOnly[]、returnCandidates[]、limitations[]。

结果用 passed / failed / not-run，区分 DOM、真实浏览器和人工。不存在的截图、未执行场景不能写通过。未实现需求保留在报告中。

## 口径

- 复用率 = reused / applicable。分母是已有且适用的组件种类，不是全库组件数或引用次数；0 分母写 null 并解释。初始目标 ≥80%。
- Token 覆盖需明确生产文件和目标属性。纳入颜色、字号、间距、边框、阴影、动效、SVG；布局比例、零值、继承和数据几何等逐项豁免。0 分母不代表通过。初始目标 ≥95%。
- 重复实现核对通用职责、代码和样式，目标 0。
- 交互率 = passed / 实现前关键交互总数，跳过/not-run 仍在分母，目标 100%。
- 素材未授权数目标 0；人工视觉验收待用户确认时写 pending。

## 调用示例

“使用 style-consumer，库位于 ./style-library，沿用已确认的 pixel-art/meadow，开发学习任务管理器：任务编辑、课程/优先级、到期筛选、完成进度、本地保存、桌面和移动布局。输出实际运行和复用报告。”

其他技术栈先判断可直接消费的范围，不为了示例强制迁移用户项目。
