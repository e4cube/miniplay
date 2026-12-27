import type {Game} from './games';

export const candyBumper: Game = {
  id:'candy-bumper',slug:'candy-bumper',title:'Candy Bumper Cars',
  shortDescription:'Bounce off a rival car or push it out of the ring.',
  description:'A free single-player bumper car game with oversized candy-colored soft-rubber cars. Bump a computer opponent for three minutes in a fenced arena, or knock it out of an open ring.',
  category:'Casual',categories:['Casual','Arcade'],tags:['bumper cars','collision','ring out'],
  icon:'🚗',cover:'/assets/covers/candy-bumper.webp',featured:true,isNew:true,
  controls:'WASD or arrow keys to steer, Space to boost. On a phone, rotate to landscape and use the touch controls.',
  seoTitle:'Candy Bumper Cars | Play Free on GameVado',
  seoDescription:'Play two free solo bumper-car modes with touch or keyboard controls.',
  howTo:['Choose free bumping or ring-out.','Steer the pink car and boost into the blue car.'],
  tips:['Save your boost for when you are lined up.'],
  faq:[{q:'Is online multiplayer available?',a:'No. This is a free solo preview against the computer.'},{q:'What language is the game interface?',a:'The current game interface is in Simplified Chinese.'}]
};
export const candyBumperZh = {
  title:'糖果碰碰车',shortDescription:'开大号糖果车，尽情碰撞，或者把对手撞出界。',
  description:'驾驶软胶碰碰车，与蓝色电脑对手对撞。碰碰乐园有围栏，三分钟自由碰撞；撞出界模式没有围栏，把对手推过地图边界就赢。当前为免费单机试玩版。',
  controls:'电脑用方向键或 WASD 转向，空格冲刺；手机横屏，用虚拟摇杆和冲刺按钮。',
  seoTitle:'糖果碰碰车 · 免费单机试玩 | GameVado',
  seoDescription:'在 GameVado 免费试玩糖果碰碰车，体验围栏自由碰撞和擂台撞出界。',
  howTo:['选碰碰乐园或撞出界。','开粉车，转向并冲刺撞蓝车。'],
  tips:['对齐对手再冲刺；擂台上要留意虚线边界。'],
  faq:[{q:'可以联机吗？',a:'当前是单机试玩，蓝车由电脑驾驶。'},{q:'手机能玩吗？',a:'支持手机触屏，建议打开独立试玩页并横屏。'}]
};
