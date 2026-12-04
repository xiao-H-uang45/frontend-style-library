# 晚间运动训练记录

从当天计划里选择一项练习，记录实际完成分钟数。每日目标为 30 分钟，每条记录接受 1–180 的整数。达到每日目标后显示里程碑。训练记录保存在当前浏览器，按本地日期归档。

在仓库根目录启动预览，打开 <http://127.0.0.1:4178/>。

```sh
node_modules/.bin/vite --config apps/night-handheld-training/vite.config.mjs --host 127.0.0.1 --port 4178 --strictPort
```

构建和测试也在仓库根目录运行。

```sh
node_modules/.bin/vite build --config apps/night-handheld-training/vite.config.mjs
node --test apps/night-handheld-training/training.test.mjs
node_modules/.bin/vitest run --config apps/night-handheld-training/vitest.config.mjs
```

手动验证时先尝试空白提交，再选项目并尝试输入 `abc`、`0` 和 `181`。输入 12 分钟并保存，再记 18 分钟，确认进度达到 100%、页面显示里程碑且刷新后保留两条记录。

消费范围见 [consumption-plan.json](consumption-plan.json)，验证记录见 [consumption-report.json](consumption-report.json)。
