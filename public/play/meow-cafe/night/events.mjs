export const KEY='meow-cafe-rainy-night-v1';
export const fresh=()=>({phase:0,coins:0,cat:'',book:'',last:'',visits:0});
const costs={guest:12,notebook:8};
export const goals=['去前窗找等咖啡的客人','到吧台煮一杯热拿铁','把拿铁端给前窗的客人','看看后窗下是什么在响','去书架看看客人落下的手记','把手记的事告诉门边的下一位客人','夜班手记已写完 · 继续在店里逛'];
export function restore(raw){try{const s=JSON.parse(raw);if(!s||!Number.isInteger(s.phase)||s.phase<0||s.phase>6)return fresh();return {...fresh(),phase:s.phase,coins:Number.isInteger(s.coins)&&s.coins>=0?s.coins:0,cat:['towel','snack'].includes(s.cat)?s.cat:'',book:['read','keep'].includes(s.book)?s.book:'',last:['coffee','quiet'].includes(s.last)?s.last:'',visits:Number.isInteger(s.visits)?Math.min(Math.max(0,s.visits),999):0};}catch{return fresh();}}
export function getEvent(id,s){const p=s.phase;
 if(id==='guest'&&p===0)return ['前窗 / 客人','被雨困住的人','常坐窗边的客人把湿伞靠在椅边：“要杯热拿铁。今晚雨好像不会停。”',[['order','记下：一杯热拿铁']]];
 if(id==='bar'&&p===1)return ['吧台 / 咖啡','热拿铁','给浓缩添上热奶。蒸汽上来时，窗上的雨光跟着晃了一下。',[['brew','冲煮并端上托盘']]];
 if(id==='guest'&&p===2)return ['前窗 / 交付','一杯热拿铁','客人接过杯子，说后窗一直有个小东西在挠玻璃。她给了 12 枚咖啡币，把一本手记忘在了书架。',[['serve','收杯款，去听听后窗']]];
 if(id==='cat'&&p>=3&&!s.cat)return ['后窗 / 偶遇','后窗的湿脚印','一只橘猫缩在窗边。柜子里有干毛巾，手边也还有旧饼干罐。它正盯着你。',[['towel','铺条干毛巾，让它自己靠近'],['snack','拿猫零食放在窗边，退后等它']]];
 if(id==='book'&&p>=4&&!s.book)return ['书架 / 遗落物','一本淋湿的手记','扉页有一个咖啡杯印，封面夹着张车票。门口的下一位客人似乎正在找它。',[['keep','不翻看，替她收好'],['read','看一眼扉页，确认是谁的']]];
 if(id==='door'&&p>=5&&!s.last)return ['门边 / 第二位客人','最后一把伞',s.book==='read'?'扉页写着“等雨停，就把喵呜咖啡馆搬进画里”。门边的人认出了字迹。':'门边的人认出了你递过来的手记：“是妹妹的。谢谢你给她留着。”',[['coffee','递还手记，留她喝杯热咖啡'],['quiet','递还手记，让她在檐下安静等雨']]];
 if(id==='cat'&&s.cat)return ['后窗 / 橘猫','橘猫还在这儿',s.cat==='towel'?'毛巾上凹了一小块。橘猫把尾巴绕在身旁，安心睡下了。':'零食少了两颗。橘猫离你近了一点，正眯着眼睛。',[]];
 return {guest:['前窗','靠窗的位置','雨点在玻璃上慢慢滑。'+(p===1?'客人还在等热拿铁。':'桌角留着一个咖啡杯印。'),[]],bar:['吧台','咖啡机','开关亮着。'+(p===2?'拿铁已经在托盘上，送去前窗吧。':'等客人点单再开机。'),[]],cat:['后窗','后窗的小角落','这里暂时只有雨在敲窗。',[]],book:['书架','夜班书架','店里的旧书和几张拍立得。'+(s.book?'遗落手记已收好。':''),[]],door:['入口','门铃','玻璃门外的路灯还是亮的。',[]]}[id];
}
export function choose(s,id,opt){const e=getEvent(id,s);if(!e?.[3].some(a=>a[0]===opt))return s;const n={...s};if(opt==='order')n.phase=1;if(opt==='brew')n.phase=2;if(opt==='serve'){n.phase=3;n.coins+=costs.guest;}if(opt==='towel'||opt==='snack'){n.cat=opt;n.phase=4;}if(opt==='read'||opt==='keep'){n.book=opt;n.phase=5;}if(opt==='coffee'||opt==='quiet'){n.last=opt;n.phase=6;n.visits++;if(opt==='coffee')n.coins+=costs.notebook;}return n;}
export function notes(s){return [s.phase>=3?'前窗的热拿铁 · 已交付':'前窗的热拿铁 · 未完成',s.cat==='towel'?'窗边橘猫 · 铺了毛巾':s.cat==='snack'?'窗边橘猫 · 留了零食':'后窗里有什么？',s.book==='read'?'遗落手记 · 看见了扉页':s.book==='keep'?'遗落手记 · 原样收好':'留意书架',s.last==='coffee'?'雨夜结局 · 灯下再坐一会儿':s.last==='quiet'?'雨夜结局 · 檐下静静等雨':'夜班尚未结束'];}
