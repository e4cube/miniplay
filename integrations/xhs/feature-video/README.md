# 街区成果短片：离线生成模块

小红书包加载 `video.js`。用户点击后，将冻结的游戏公开成果传给同步渲染函数；不把存档、资金、居民来信、账号等数据放进短片。普通网页无需加载。

```js
const clip = await window.GameVadoStreetVideo.create({
  drawFrame(ctx, progress, frameIndex) {
    // 在 224 × 400 画布绘制当前帧；progress 范围 0 至 1。
  },
  onProgress(fraction) { /* 更新进度，范围 0 至 1 */ },
  signal: cancellationSignal,
});
const video = window.GameVadoStreetVideo.toDataUri(clip.bytes);
await ops.postVideo({ title, content, video, cover });
```

离线 MP4，AVC/H.264 Constrained Baseline 3.1、YUV420p、无音轨、30 帧、8 FPS、3.75 秒。运行时只使用 Canvas 2D 与普通 JavaScript，文件小于 4 MiB，不依赖网络、WASM、WebCodecs、MediaRecorder、摄像头和麦克风。采用无损宏块式编码保证可用，不是优化大小的生产编码器；后续真机若遇到机型硬解、尺寸、时长或桥接体积报错，应回退图文笔记，并用真机反馈调整参数。官方 `writeTempFile` 支持 MP4；发布桥接不代表审核通过。

验收：Chromium 模拟 390 × 844 触屏以同版街区地图生成，用 FFprobe 检查容器、分辨率、时长和编解码器，再用 FFmpeg 严格解码，确认所有 30 帧可读且画面不同。检测生成取消路径，未在实体 iOS/Android 小红书 App 验证 MP4 导入。
