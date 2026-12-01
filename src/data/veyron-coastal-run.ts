import type {Game} from './games';

export const veyronCoastalRun: Game = {
  id: 'veyron-coastal-run',
  slug: 'veyron-coastal-run',
  title: 'VEYRON · Coastal Run',
  shortDescription: 'Race a sunset coastline in a 3D sprint or go for a free drive.',
  description: 'Drive a Veyron-inspired supercar across five coastal sectors, from sweeping seaside bends to a high-speed final straight. Challenge your best time in the 5 km sprint or explore the route in free drive mode.',
  category: 'Arcade',
  tags: ['racing', 'driving', '3D', 'time trial', 'racing game'],
  icon: '🏎️',
  featured: true,
  isNew: true,
  controls: 'WASD or arrows to drive, Space for handbrake, Shift for nitro, C to change camera, R to restart, and Esc to pause. Touch buttons are available on mobile.',
  seoTitle: 'VEYRON · Coastal Run | 3D Racing Game on GameVado',
  seoDescription: 'Race a 5 km coastal sprint or take a free drive at sunset in this 3D browser racing game.',
  howTo: ['Start the engine for a timed 5 km sprint, or select Free Drive.', 'Follow the route preview and brake before tight corners.', 'Use nitro on straights and pass traffic closely to refill it.'],
  tips: ['Open the full-screen game on a phone and hold it sideways.', 'Select low graphics quality if performance drops.'],
  faq: [
    {q: 'Does the game save my best time?', a: 'Yes, your best sprint time is stored in the current browser.'},
    {q: 'What does the game require?', a: 'A browser with WebGL 2. The in-game interface is in Chinese.'},
  ],
};

export const veyronCoastalRunZh = {
  title: 'VEYRON · 海岸疾驰',
  shortDescription: '驾车穿过落日海岸，挑战 5 公里计时赛或自由驾驶。',
  description: '驾驶威龙风格超跑穿越五段 3D 海岸公路，从滨海弯道一路开到终点前的高速直道。你可以挑战 5 公里冲刺纪录，也可以沿海岸自由兜风。',
  controls: 'WASD 或方向键驾驶，空格手刹，Shift 氮气，C 切换视角，R 重开，Esc 暂停。手机支持触屏按键。',
  seoTitle: 'VEYRON · 海岸疾驰｜3D 海岸赛车游戏 - GameVado',
  seoDescription: '在 GameVado 在线玩《VEYRON · 海岸疾驰》，体验 5 公里 3D 海岸竞速和落日自由驾驶。',
  howTo: ['点击「启动引擎」进入 5 公里计时赛，或选择「自由驾驶」。', '观察路线预览与建议车速，提前为急弯减速。', '在直道使用氮气，贴近超车可以补充氮气。'],
  tips: ['手机建议打开独立游戏画面并横屏。', '如果画面卡顿，可以在设置里降低画质。'],
  faq: [
    {q: '最佳成绩会保存吗？', a: '5 公里冲刺的最佳成绩保存在当前浏览器。'},
    {q: '游戏对浏览器有什么要求？', a: '浏览器需要支持 WebGL 2。'},
  ],
} satisfies Partial<Game>;
