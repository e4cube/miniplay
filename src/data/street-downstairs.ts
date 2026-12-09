import type {Game} from './games';

export const streetDownstairs: Game = {
  id: 'street-downstairs',
  slug: 'street-downstairs',
  title: 'The Street Downstairs',
  shortDescription: 'Grow a pixel-art neighborhood across nine districts and host its first community festival.',
  description: 'Start on Wutong Road. Connect roads, place businesses and housing, and respond to residents’ proposals. Expand across nine districts until the neighborhood is ready for a community festival, then keep building. The in-game interface is in Simplified Chinese.',
  category: 'Strategy',
  categories: ['Strategy', 'Casual'],
  tags: ['city building', 'management', 'simulation', 'pixel art'],
  icon: '🏘️',
  cover: '/assets/covers/street-downstairs.webp',
  featured: true,
  isNew: true,
  controls: 'Click or tap to pick a building and select an empty tile beside a road. Check the preview, then confirm.',
  seoTitle: 'The Street Downstairs | Free Neighborhood Builder on GameVado',
  seoDescription: 'Plan roads and facilities, respond to residents, unlock nine districts and host a festival in this free pixel-art management game.',
  howTo: ['Build facilities and roads to serve the neighborhood.', 'Advance the day, settle your accounts and handle resident requests.', 'Meet the goals and choose a festival activity.'],
  tips: ['Check service coverage before spending money.', 'A district needs a road connection as well as a land purchase.'],
  faq: [
    {q:'Is progress saved?', a:'Progress saves in the browser on this site. Saves from another site or platform do not transfer.'},
    {q:'Can I keep playing after the festival?', a:'Yes. The festival unlocks a report, and you can keep building in the same neighborhood.'},
    {q:'What language is the game in?', a:'The game interface is in Simplified Chinese.'},
  ],
};

export const streetDownstairsZh = {
  title: '楼下那条街',
  shortDescription: '铺路、盖房、回应邻里来信，把九个片区建成社区，再筹办首届社区节。',
  description: '从梧桐路出发，在路旁盖房、开店、建公交站。邻居会来信申请自建设施，你可以批准、拨款或暂缓。扩建九个片区、满足居民需求后，可以从早市、运动会和灯会中选择一项；办完活动还能留在原街区继续建设。',
  controls: '用鼠标或手指选择建筑，点临路空地，查看覆盖和成本后确认建造。',
  seoTitle: '楼下那条街｜免费在线社区经营小游戏 - GameVado',
  seoDescription: '在 GameVado 免费玩《楼下那条街》：扩建九个片区，回应居民自建申请，筹办你的首届社区节。',
  howTo: ['铺设道路，在路旁建造设施和住宅。', '结算到下一天，查看账本和居民来信。', '满足社区节目标后选择活动，活动后可继续建设。'],
  tips: ['先看覆盖范围，再确认付款。', '解锁新片区后，先把道路接进去。'],
  faq: [
    {q:'可以保存进度吗？', a:'进度保存在这个网站的当前浏览器里；其他网站或平台的旧档不会迁移。'},
    {q:'办完社区节以后还可以玩吗？', a:'可以。你会收到一份经营报告，还能在原街区继续建设。'},
  ],
} satisfies Partial<Game>;
