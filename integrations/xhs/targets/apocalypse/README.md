# 末日前30天 V0.5 · 小红书版

现有 GameVado 游戏 `public/play/apocalypse30/index.html` 的离线构建。不使用同名项目、Godot、WASM 或外网资源，也不改 GameVado 网页入口和浏览器存档结构。

从仓库根目录执行：
```sh
npm install --prefix integrations/xhs
node integrations/xhs/targets/apocalypse/build.cjs . /tmp/apocalypse-xhs
```

保留原有灾前和灾后流程、原 `d30_proto_v1` 数据结构。小红书用原生本机存档；读取失败不会覆盖原生旧档。战报仅使用阶段、天数、健康、住处安全，不包含玩家名、资金或日志。排行榜与赞赏待平台确认，默认不启用。

离线包通过 ES2017 语法和模拟小红书 SDK 的 Chromium 手机触屏测试：开局、存读档、两个章节衔接、30 天结局以及图文/动态战报与评论入口。测试构造了接近结局的状态，并非人工逐日通关。真机验证在发布前独立记录。
