# 末日前30天 V0.5 · TapTap H5 发行说明

- 类型：H5 小游戏；竖屏；免费试玩；单机；简体中文。
- 包体入口：public/play/apocalypse30/index.html。完整独立 HTML，无需 Next.js、网络接口或额外资源。
- 打包：仓库根目录运行 `python3 scripts/package-apocalypse30-taptap.py`，输出 ZIP 根目录包含 index.html。
- 游戏内没有登录、内购或广告 SDK。存档为本地浏览器存储，不跨设备同步。
- 宣传封面草稿：public/assets/covers/apocalypse30.svg（需按后台实际要求导出 PNG/JPEG 和尺寸）。
- 上架前：确认开发主体、同名游戏、平台要求的资质与测试状态；上传包体、生成测试二维码、真机自测、填写商店资料后再提审。
- 官方文档：https://developer.taptap.cn/v3/cli/skills/taptap-package-management/

## 游戏简介
你梦见城市将在30天后陷入停摆。选择角色与职业，在有限行动力内囤积物资、探索城市、寻找稀有设备、建设避难所。灾变降临后，你还要面对30天资源消耗、居民互助和种植挑战。每一次选择都决定你的生存结局。

## 推荐标签
生存、模拟经营、策略、资源管理、单机、竖屏。

## 开发者自测
角色选择、采购议价、地图解锁、长按搜刮、背包容量、存档刷新、灾前30天过渡、灾后30天、结算、手机安全区及触控。未宣称平台审核通过。
