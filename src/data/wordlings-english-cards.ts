import type {Game} from './games';

export const wordlings: Game = {
  id: 'wordlings-english-cards',
  slug: 'wordlings-english-cards',
  title: 'Wordlings: English Cards',
  shortDescription: 'Tear open card packs, collect English words, practice vocabulary and battle with your cards.',
  description: 'Discover illustrated English vocabulary in collectible packs. Flip cards for meanings and examples, listen to pronunciations, practice spelling and multiple-choice questions, review mistakes and use your collection in card battles. Collection and learning progress are saved in this browser. The in-game interface is in Simplified Chinese.',
  category: 'Card',
  categories: ['Card', 'Brain', 'Casual'],
  tags: ['english vocabulary', 'flashcards', 'card collecting', 'learning', 'card battle'],
  icon: '🃏',
  cover: '/assets/covers/wordlings-english-cards.svg',
  featured: true,
  isNew: true,
  controls: 'Click or tap to navigate and flip cards. Drag the pack seal or use the open-pack button. Use the training interface to answer vocabulary questions.',
  seoTitle: 'Wordlings: English Vocabulary Card Game | GameVado',
  seoDescription: 'Play Wordlings for free: open vocabulary card packs, collect illustrated English words, practice spelling and enjoy card battles.',
  howTo: ['Choose a pack and tear its seal or press the open button.', 'Flip the cards to learn their meanings and explore your collection.', 'Practice vocabulary, review mistakes and try card battles.'],
  tips: ['Training can earn more pack-opening opportunities.', 'Keep learning progress in the same browser.'],
  faq: [{q:'Does it cost money?',a:'The game can be played for free.'},{q:'Is progress saved?',a:'Progress is saved in the current browser on this site; another site or device will not automatically share the save.'},{q:'What language is the game interface?',a:'The interface is in Simplified Chinese, and the cards teach English vocabulary.'}],
};

export const wordlingsZh = {
  title: '单词奇遇 · Wordlings',
  shortDescription: '撕开卡包，收藏英语单词卡，记忆训练、错题复习和卡牌对战。',
  description: '探索主题卡包，收藏带有原创插画的英语单词卡。翻面查看释义与例句，点击听发音，通过选择题和拼写题练习，复习错题，还能使用收藏的卡牌参加对战。收藏和学习进度保存在当前浏览器。',
  controls: '点击或轻触导航和卡片；拖动封条或点击拆包按钮；在记忆训练中选择答案或输入拼写。',
  seoTitle: '单词奇遇 Wordlings｜免费英语单词抽卡小游戏 - GameVado',
  seoDescription: '免费在线玩单词奇遇：撕卡包、收藏英语单词卡、听发音、记忆训练、错题复习和卡牌对战。',
  howTo: ['选择主题卡包，拖动封条或点击按钮拆包。','翻开卡片查看单词释义与例句，收入图鉴。','完成词汇训练、复习错题，并尝试卡牌对战。'],
  tips: ['通过记忆训练获取更多抽包机会。','使用同一个浏览器保留收藏和学习记录。'],
  faq: [{q:'需要付费吗？',a:'可以免费游玩。'},{q:'进度可以保存吗？',a:'进度保存在这个网站的当前浏览器，不会自动同步其他域名或设备的旧档。'},{q:'手机可以玩吗？',a:'游戏提供触控操作和移动端布局；也可打开独立游戏页面。'}],
} satisfies Pick<Game,'title'|'shortDescription'|'description'|'controls'|'seoTitle'|'seoDescription'|'howTo'|'tips'|'faq'>;
