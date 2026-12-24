# GameVado 小红书小工具运营模块

将 `gamevado-xhs-ops.js` 和 `gamevado-xhs-panel.js` 作为经典脚本放入小红书离线包；普通网页构建不要引用它们。先加载 adapter，再加载 panel。

```js
const ops = GameVadoXhsOps.create({
  authorName: 'GameVado',
  fullscreen: true, // 仅在发布环境确认为全屏时配置
  board: 1,
  rankEnabled: false,   // 创服确认内测权限与头像昵称授权后才启用
  rewardEnabled: false // 创服发布配置确认赞赏开启后才启用
});
await GameVadoXhsOps.mount(container, ops, {
  getSummary: () => ({ title: '我的街区', content: '公开的建设成果摘要' }),
  getImage: () => imageDataUri,
  getVideo: async () => ({ video: mp4DataUri, cover: optionalImageDataUri }),
  getScore: () => finalPublicScore
});
```

不要传完整存档、资金来源、来信、用户凭证或识别符。仅显式点击才调用内容/分享/赞赏/提交成绩接口。榜单只缓存脱离存档的展示数据（内存，45 秒），昵称由平台提供，不额外采集或持久化。Wish 是当前承载上下文评论编辑器的文本草稿，发布由用户确认；不支持指定任意笔记，不自动跟评。关注只提示上方原生菜单，不调用已下线接口，不承诺关注状态。站内/站外分享能否完成由宿主决定；赞赏不自动确认支付。

视频字段应为本地 MP4 数据 URI；支持已知容器路径格式，写入临时文件后将 SDK 返回的路径原样使用。外链、blob URL、独立文件路径不是发布源。大媒体使用 writeTempFile。若无客户端或版本缺失，模块不尝试绕过权限。窗口内暴露的榜单配置是接入方部署信息，最终权限由 App SDK 检查。

## 验收

节点测试：`CHROME_BIN=/tmp/chromium node test-ops.cjs`（本环境 acorn 安装于 `/tmp/street-compat-tools/node_modules`）。在创服模拟器、Android/iOS 小红书真机上，还应执行：

1. 从承载笔记打开全屏版本，验证成果评论的图片、许愿草稿、取消返回时存档与前台恢复；从独立入口核验不可路由提示。
2. 图文和视频分别打开原生编辑器，检查标题、封面、视频播放、取消不报成功；测试相册拒绝权限。
3. 站内分享卡片、取消分享、半屏降级；使用右上角菜单手动关注。
4. 打开已授权与未授权的测试配置，验证榜单昵称授权、取消赞赏和权限失败；无权限不显示入口。
5. 飞行模式重新打开，游戏、旧档和本地成果可正常工作；不把缺少原生能力当作小游戏不可用。

[平台能力清单](https://miniapp-sandbox.xiaohongshu.com/minitool/doc) · [关注作者](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/platform-api-follow)

## GameVado 默认接入

新游戏发布小红书小工具版本时，默认接这套模块；普通网页端不打包、不引用。各游戏在成果页或暂停菜单传入自己的公开战报、图像、动态片段，不传全量存档。用户点击后才打开原生编辑器；没有权限的入口保持关闭。当前《霓雨街区》成绩支持存档码导入，**不能把它直接作为可信的公开排行榜成绩**。如需上榜，先建立单独的、可验证的成绩口径。不为赞赏假设权限。

### 构建两个独立离线包（从仓库根目录执行）

```bash
npm install --prefix integrations/xhs
python3 integrations/xhs/targets/neon/build.py . /tmp/neon-xhs
bash integrations/xhs/targets/street/build.sh . /tmp/street-xhs
```

两个命令均要求全新输出目录。ZIP 根目录为 `index.html`。第一包取 `public/play/neon-rain/mobile`，保留 `neon-rain-v1`、原生存档逻辑和横屏操作；分享的是从当前游戏画面生成的动态战报，不是完整实机录像。第二包取 `public/play/street-downstairs`，保持 `street-diary-v4`。网页入口不变。

测试：运行任一个输出目录的 `python3 -m http.server` 本机服务，再设置 `NEON_URL` 或 `STREET_URL` 运行对应的 `targets/*/test.cjs`。设置 `CHROME_BIN` 指向已安装 Chromium；视频解码验证需要 ffmpeg/ffprobe。模拟测试不代表真实客户端能力已通过。
