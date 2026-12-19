import type {Game} from './games';

export const jellyWorms: Game = {
  id: 'jelly-worms',
  slug: 'jelly-worms',
  title: 'Jelly Worms',
  shortDescription: 'Guide colorful jelly worms into matching holes across 80 puzzles.',
  description: 'Drag each jelly worm by its head and make room for the others. Start with simple turns, then guide up to four wobbly jelly worms through shared paths and narrow corridors.',
  category: 'Puzzle',
  tags: ['puzzle', 'path planning', 'drag', 'color matching'],
  icon: '🐛',
  featured: true,
  isNew: true,
  controls: 'Press and drag a worm’s head with your mouse or finger.',
  seoTitle: 'Jelly Worms | Free Online Puzzle Game on GameVado',
  seoDescription: 'Play Jelly Worms on GameVado. Drag colorful worms through 80 grid puzzles and guide them into matching holes.',
  howTo: ['Drag a worm’s head one square at a time.', 'Guide each worm into its matching hole.', 'Send every worm home to unlock the next level.'],
  tips: ['Move the worm blocking a shared path first.', 'Restart the current puzzle whenever you get stuck.'],
  faq: [{q:'Is progress saved?', a:'Unlocked levels are saved in the same browser.'}],
};

export const jellyWormsZh = {
  title: '果冻虫回家',
  shortDescription: '拖动彩色果冻虫，穿过 80 关迷阵，钻进同色洞口。',
  description: '按住会眨眼的果冻虫，给伙伴让路；撞上障碍时，虫虫会晕出小星星。从简单转弯开始，逐步挑战四只虫同时让路、交叉路线和狭窄通道。',
  controls: '用鼠标或手指按住虫头，沿相邻格子拖动。',
  seoTitle: '果冻虫回家｜免费在线益智小游戏 - GameVado',
  seoDescription: '在 GameVado 免费玩《果冻虫回家》，拖动彩色果冻虫，挑战 80 关同色归位谜题。',
  howTo: ['按住虫头，沿相邻格子拖动。', '把每只果冻虫带进同色洞口。', '所有果冻虫归位后解锁下一关。'],
  tips: ['先移开堵住公共路线的果冻虫。', '卡关时可以随时重开本关。'],
  faq: [{q:'关卡进度会保存吗？', a:'已解锁关卡会保存在当前浏览器。'}],
} satisfies Partial<Game>;
