import type {Game} from './games';

export const clockOut: Game = {
  id: 'clock-out-3d',
  slug: 'clock-out-3d',
  title: 'Clock Out 3D',
  shortDescription: 'Smash office furniture, earn coins and explore nine destructible maps.',
  description: 'A first-person physics sandbox with free destruction, safe retrieval, timed demolition and a 25-wave robot challenge. The in-game interface is in Simplified Chinese.',
  category: 'Action',
  categories: ['Action', 'Arcade'],
  tags: ['physics sandbox', 'destruction', '3D', 'office'],
  icon: '🔨',
  cover: '/assets/covers/clock-out-office.webp',
  featured: true,
  isNew: true,
  controls: 'Desktop: WASD to move, mouse to look, T to open challenges. Mobile: left joystick to move, drag the right side to look.',
  seoTitle: 'Clock Out 3D – Physics Destruction Sandbox | GameVado',
  seoDescription: 'Play Clock Out 3D, a browser sandbox with nine maps, unlockable tools and three challenges.',
  howTo: ['Break objects to earn coins and buy tools.', 'Buy a sand bomb for 100 coins and detonate it to enable map switching.', 'Open the challenge menu to try safe retrieval, timed demolition or robot waves.'],
  tips: ['Try landscape mode on mobile.', 'Use the gravity tool to carry the safe without damaging it.'],
  faq: [{q: 'Can I play on mobile?', a: 'Yes, in browsers that support WebGL 2 and WebAssembly.'}],
};

export const clockOutZh = {
  title: '暴力下班',
  shortDescription: '拆办公桌、赚金币，在九张地图里自由探索和破坏。',
  description: '第一人称 3D 物理沙盒。自由拆除场景、驾驶车辆、解锁装备，也可以挑战保险箱搬运、限时拆除和 25 波机械尸潮。',
  controls: '电脑用 WASD 移动、鼠标转向、T 打开挑战。手机用左侧摇杆移动，滑动右侧转向。',
  seoTitle: '暴力下班 · 3D 物理破坏沙盒 | GameVado',
  seoDescription: '在线玩《暴力下班》，探索九张地图，解锁装备，体验自由破坏和三种挑战。',
  howTo: ['破坏场景物件赚金币，进商店购买装备。', '花 100 金币购买沙炸弹，引爆后即可切换地图。', '点击上方「玩法挑战」，选择保险箱搬运、限时拆除或机械尸潮。'],
  tips: ['手机建议横屏。', '搬运保险箱时用引力器吸取，留意箱子的耐久。'],
  faq: [{q: '手机可以玩吗？', a: '支持 WebGL 2 和 WebAssembly 的手机浏览器可以游玩。'}],
};
