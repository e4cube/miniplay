/* Semantic pixel artwork: nouns are the subject; people appear only for human states/actions. */
function pixelArt(d){
 const w=d.word,t=d.type,night=['moon','star','sleep','sleepy'].includes(w),p=packCatalog.find(p=>p.id===t)||packCatalog[0];let out='';
 const r=(x,y,a,b,c)=>out+=`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${c}"/>`;
 const poly=(pts,c)=>out+=`<polygon points="${pts}" fill="${c}"/>`;
 const line=(x,y,x2,y2,c,width=1)=>out+=`<path d="M${x} ${y}L${x2} ${y2}" stroke="${c}" stroke-width="${width}" fill="none"/>`;
 const sprite=(map,x,y,pal,scale=2)=>map.forEach((row,j)=>[...row].forEach((v,i)=>{if(pal[v])r(x+i*scale,y+j*scale,scale,scale,pal[v])}));
 const palette={o:'#76574b',a:'#dbaa7b',b:'#edcfa0',s:'#f6dfb6',e:'#343f50',p:'#dc9ea1',g:'#739969',l:'#b0c886',r:'#cc7677',w:'#f3ecdb',d:'#7c9bb9',y:'#ebcc85',f:'#b59ac7'};
 const tree=(x,y,s=1)=>{out+=`<g transform="translate(${x} ${y}) scale(${s})">`;r(7,18,4,15,'#8c7360');r(2,8,15,17,'#729777');r(5,2,10,24,'#83a57d');r(0,15,19,7,'#729777');r(7,5,4,9,'#a3bd87');out+='</g>'};
 const c1=night?'#303951':t==='food'?'#dfc1ba':t==='daily'?'#c4c9c6':t==='animal'?'#bbd3bd':t==='feeling'?'#d4c6df':t==='action'?'#bdd7d7':'#b8d1da';
 r(0,0,160,112,c1);r(0,0,160,3,'#ffffff20');
 for(let i=0;i<20;i++)r((i*37+5)%160,(i*19+11)%62,1,1,night?'#e6d9b4':'#ffffff40');
 if(t==='animal'||t==='nature'){poly('0,68 31,52 58,62 98,43 160,65 160,112 0,112',night?'#52655e':'#9bb89b');tree(8,43,.8);tree(137,35,1);for(let i=0;i<30;i++)r((i*29+8)%154,82+(i*13)%25,2,1,i%3?'#d7d7a56b':'#76936b77')}
 else{r(0,77,160,35,night?'#6b6e86':t==='food'?'#c9b6a4':t==='daily'?'#b5b7a7':'#bdb7c6');for(let i=0;i<10;i++){line(i*20,77,i*20-18,112,'#fff2');line(0,85+i*12,160,85+i*12,'#ffffff20')}r(17,20,19,29,'#ffffff26');r(19,22,15,25,'#d8e5d35c');r(26,22,1,25,'#eee9d970');r(19,33,15,1,'#eee9d970')}
 // A bevelled plinth gives each object a collectible diorama setting.
 poly('29,81 77,63 132,82 82,103',night?'#7b7886':t==='food'?'#f2ddc2':t==='daily'?'#dad7bc':'#d5d4b8');poly('29,81 82,103 82,108 29,86',night?'#5d5b73':'#a7b09a');poly('82,103 132,82 132,87 82,108',night?'#494c65':'#83978b');
 let human=t==='feeling'||t==='action'&&w!=='fly';
 out+=`<g transform="translate(42 22) scale(2.3)">`;
 function dotFace(x,y){r(x,y,1,2,'#34414a');r(x+7,y,1,2,'#34414a');r(x+3,y+4,2,1,'#a26a67')}
 function food(word){
 const round=(color)=>{r(7,10,18,17,color);r(4,14,24,9,color);r(10,8,12,21,color);r(8,12,3,5,'#fff3');r(15,5,2,5,'#806646');r(17,4,6,3,'#8ba370')};
 if(['apple','orange','lemon','pear','peach','tomato','potato','onion'].includes(word)){let color={apple:'#cb7776',orange:'#e5a56d',lemon:'#e6d18b',pear:'#b9c28a',peach:'#e5aaa0',tomato:'#cb7776',potato:'#bfa17b',onion:'#d5bd9d'}[word];round(color);if(word==='pear'){r(11,4,10,12,color);r(13,1,6,7,color)}if(word==='lemon')r(2,17,28,4,color);if(word==='peach')line(16,12,14,25,'#c58e86');if(word==='potato')for(let i=0;i<5;i++)r(7+i*4,14+i%3*3,1,1,'#947b60');if(word==='onion'){line(11,11,9,24,'#aa927a');line(20,11,22,24,'#aa927a')}}
 else if(word==='banana'){poly('4,6 6,17 12,25 21,28 28,25 30,20 22,22 15,18 10,10 8,4','#e8ce86');poly('6,7 8,17 14,23 23,26 28,23 20,24 12,19 8,9','#c9ae64');r(5,3,3,4,'#827057')}
 else if(word==='grape'){for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){r(5+i*6+j*3,9+j*5,5,5,i%2?'#9f85b6':'#b39bc8');r(6+i*6+j*3,9+j*5,2,1,'#d9c7e0')}r(15,3,2,7,'#7c9666');r(17,3,7,3,'#a1b87a')}
 else if(word==='strawberry'){poly('5,10 27,10 27,20 16,30 5,20','#cc7d83');poly('8,8 16,4 24,8 29,7 23,12 17,10 12,13 4,8','#88a575');for(let i=0;i<12;i++)r(8+(i*5)%17,13+Math.floor(i/4)*4,1,2,'#f4d3a0')}
 else if(word==='watermelon'){poly('2,10 30,10 27,23 22,29 10,29 5,23','#7f9c76');poly('4,10 28,10 25,22 21,26 11,26 7,22','#dfd6a5');poly('6,10 26,10 24,20 20,24 12,24 8,20','#d68b8c');for(let i=0;i<6;i++)r(10+i%3*5,13+Math.floor(i/3)*5,1,2,'#5e6554')}
 else if(word==='cherry'){r(5,19,9,9,'#ba6f77');r(19,17,9,9,'#cc7c85');line(10,19,18,4,'#739568');line(23,17,18,4,'#739568');r(18,3,9,3,'#95ae7e');r(7,20,2,3,'#edada6')}
 else if(word==='pineapple'){r(8,11,16,18,'#d3b875');r(6,15,20,10,'#d3b875');for(let i=0;i<20;i++)r(8+i%5*3,13+Math.floor(i/5)*4,1,2,'#a28c61');poly('7,2 14,9 16,0 20,8 27,3 24,12 9,12','#7e9c6b')}
 else if(word==='carrot'){poly('6,9 24,9 21,19 8,30','#dfaa7d');r(12,5,8,5,'#86a474');r(9,0,3,8,'#8dab79');r(15,1,3,8,'#749763');r(21,0,3,8,'#91ad77');line(8,14,15,15,'#bd8c67');line(10,21,15,22,'#bd8c67')}
 else if(word==='corn'){r(10,5,12,23,'#e7ca85');r(12,3,8,27,'#e7ca85');for(let i=0;i<20;i++)r(11+i%3*4,7+Math.floor(i/3)*3,2,1,'#c9ac63');poly('2,16 9,20 12,29 16,31 24,17 30,11 26,27 18,32 8,31','#90a779')}
 else if(['milk','juice'].includes(word)){r(7,8,19,22,word==='milk'?'#f1e9d4':'#e6bc83');poly('7,8 13,2 24,2 26,8',word==='milk'?'#a2bdcf':'#98af81');r(13,1,11,2,'#e9e4cf');r(10,14,13,9,word==='milk'?'#95b4c9':'#d38e60');if(word==='milk'){r(14,15,5,2,'#eef2df');r(13,17,7,4,'#eef2df')}else{r(14,16,5,5,'#f0cc8b');r(18,13,3,3,'#8ba776')}r(8,9,2,19,'#fff5')}
 else if(['bread','cookie','cake','chocolate','butter','cheese','candy'].includes(word)){if(word==='bread'){r(5,10,23,18,'#bb916d');r(3,7,27,14,'#d8ad7e');r(6,5,21,20,'#eccb98');r(8,9,3,3,'#d1aa7a');r(22,19,2,2,'#d1aa7a')}if(word==='cookie'){r(6,6,21,22,'#d3af7d');r(3,10,27,14,'#d3af7d');for(let i=0;i<8;i++)r(7+(i*7)%18,9+Math.floor(i/3)*6,2,2,'#876850')}if(word==='cake'){r(4,17,25,12,'#d1a593');r(4,15,25,5,'#f1dfc4');r(5,23,23,2,'#ae7f79');r(5,29,23,2,'#a49b8b');r(11,10,2,5,'#b9a2c8');r(21,10,2,5,'#9cbfc4');r(11,7,2,3,'#e5bd6f');r(21,7,2,3,'#e5bd6f');r(6,13,21,2,'#e8c1b5')}if(word==='chocolate'){r(5,5,23,25,'#82614f');for(let j=0;j<3;j++)for(let i=0;i<3;i++){r(6+i*7,6+j*7,6,6,'#a78060');r(7+i*7,7+j*7,4,1,'#cba27b')}r(4,24,25,7,'#b89bb7');r(4,24,25,2,'#e2d8cf')}if(word==='cheese'){poly('3,16 21,6 30,15 30,28 3,28','#e5ca87');poly('3,16 21,6 30,15','#f0dcab');r(8,20,3,3,'#c2a56c');r(22,18,4,3,'#c2a56c');r(16,25,2,2,'#c2a56c')}if(word==='butter'){r(2,25,29,3,'#e5e0cd');r(5,13,23,12,'#dcc98f');poly('5,13 11,8 30,8 28,13','#f0dfa7');r(7,15,2,7,'#f6e8b5')}if(word==='candy'){poly('0,10 7,14 7,22 0,26 2,17','#b19bc4');poly('32,10 25,14 25,22 32,26 30,17','#b19bc4');r(7,11,18,15,'#d99da9');r(10,11,3,15,'#ecd3bc');r(19,11,3,15,'#ecd3bc')}}
 else if(word==='egg'){r(8,10,17,18,'#efe4ce');r(10,5,13,25,'#efe4ce');r(13,2,7,28,'#efe4ce');r(11,9,3,10,'#fff5');r(21,15,3,11,'#d4c5ad')}
 else if(['rice','soup'].includes(word)){r(3,16,27,7,'#9cafba');poly('3,21 30,21 25,29 9,29','#8ca2b1');r(8,28,17,3,'#8296a3');r(4,12,25,7,word==='rice'?'#f5ebd6':'#d6ac7e');if(word==='rice'){r(8,8,17,10,'#f5ebd6');for(let i=0;i<12;i++)r(6+i%6*4,13+Math.floor(i/6)*3,2,1,'#d8ceb5')}else{r(9,14,4,2,'#8ba779');r(22,13,3,3,'#c88471')}}
 else if(['coffee','tea','cup'].includes(word)){r(5,10,20,17,word==='coffee'?'#d2b59e':'#e4dbc0');r(25,13,5,10,'#c1c8b2');r(26,15,2,5,c1);r(6,10,18,3,word==='coffee'?'#775848':'#9baf8b');r(8,26,15,3,'#b6c1ad');r(2,30,29,2,'#d7d9c3');if(word==='tea'){line(21,11,24,21,'#7d8b6e');r(23,20,4,5,'#a3b78b')}line(11,7,13,1,'#ffffff70');line(18,7,20,2,'#ffffff70')}
 }
 function animal(word){let pal={...palette},map=pixelSprites[word];
 if(!map){if(['cow','pig','sheep','goat','horse','deer','giraffe','elephant'].includes(word)){let col={cow:'#ece4d2',pig:'#dca6a5',sheep:'#e4dfce',goat:'#c7bba0',horse:'#b38b70',deer:'#c6a179',giraffe:'#d6b37c',elephant:'#a7acb9'}[word];r(5,14,19,11,col);r(3,17,3,6,col);r(7,24,4,7,col);r(19,24,4,7,col);r(19,7,9,13,col);r(17,8,4,5,col);r(25,10,1,2,'#34424a');if(word==='elephant'){r(25,15,5,14,col);r(19,10,4,8,'#9298a6');r(27,27,4,2,col)}if(word==='giraffe'){r(20,0,6,22,col);r(19,-1,12,7,col);r(27,1,1,2,'#34424a');for(let i=0;i<5;i++)r(8+i%3*5,16+Math.floor(i/3)*4,2,2,'#a0825b');r(22,7,2,2,'#a0825b');r(23,13,2,2,'#a0825b')}if(word==='cow'){r(7,16,5,4,'#655951');r(17,21,5,3,'#655951');r(22,16,7,4,'#d6b4ab');r(20,5,2,3,'#d5bf91');r(26,5,2,3,'#d5bf91')}if(word==='pig'){r(24,14,6,5,'#c88e91');r(25,15,1,2,'#875f65');r(28,15,1,2,'#875f65')}if(word==='sheep'){for(let i=0;i<8;i++)r(3+i%4*5,11+Math.floor(i/4)*6,6,6,'#f2ebd8');r(23,10,5,8,'#8e8477')}if(['goat','deer'].includes(word)){line(22,7,19,1,'#8b795e',2);line(26,7,29,0,'#8b795e',2)}if(word==='horse'){r(18,8,3,13,'#80624f');r(4,13,2,13,'#80624f')}return}
 if(['fox','wolf','lion','tiger','panda','mouse','monkey'].includes(word)){map=pixelSprites[word==='panda'?'bear':word==='mouse'?'cat':'dog'];pal.a={fox:'#cf9c79',wolf:'#a2a9b3',lion:'#d6b47b',tiger:'#d6ad79',panda:'#eee8d6',mouse:'#b5b1bc',monkey:'#ad8c73'}[word];if(word==='lion'){r(1,3,28,25,'#ab8b65');r(4,0,22,30,'#ab8b65')}if(word==='mouse'){r(0,0,10,10,'#c8b7b8');r(21,0,10,10,'#c8b7b8')}}
 if(['chicken','duck','penguin'].includes(word)){map=pixelSprites.bird;pal.d=word==='chicken'?'#f0e6cf':word==='duck'?'#c1bba1':'#596b79';if(word==='chicken')r(13,1,7,4,'#c47e7b')}
 if(word==='dolphin'){poly('2,20 6,11 16,6 26,10 31,14 23,15 20,23 10,26 3,24 0,29 0,21','#8eafc2');poly('14,9 20,1 22,12','#8eafc2');r(25,11,1,1,'#354b5b');r(11,20,8,4,'#c3d2d2');return}
 if(word==='turtle'){r(5,9,22,17,'#7f9b73');r(8,6,16,23,'#7f9b73');r(1,15,6,7,'#b2c18a');r(27,15,5,7,'#b2c18a');r(5,25,5,5,'#a3b180');r(23,25,5,5,'#a3b180');r(10,10,12,14,'#a4b38a');line(16,10,16,24,'#708963');line(10,17,22,17,'#708963');r(2,16,1,1,'#405043');return}
 if(word==='snake'){poly('4,6 17,6 22,11 22,17 12,17 12,22 28,22 28,29 8,29 4,25 4,19 15,19 15,12 4,12','#8da67b');r(2,4,10,9,'#a3b88b');r(4,6,1,1,'#3e4c40');r(1,10,4,1,'#bd8e87');return}
 if(word==='butterfly'){poly('3,3 12,6 15,15 11,25 4,27 1,21 6,16 0,10','#b09bc5');poly('29,3 20,6 17,15 21,25 28,27 31,21 26,16 32,10','#d1b3cb');r(15,8,2,21,'#796779');r(5,8,6,6,'#e1c1c8');r(21,8,6,6,'#e7d0a7');line(15,8,11,3,'#796779');line(17,8,21,3,'#796779');return}
 if(word==='bee'){r(4,11,24,12,'#d7bd7d');r(8,8,16,18,'#dfc787');r(10,10,3,14,'#746d5b');r(19,10,3,14,'#746d5b');r(7,2,9,9,'#e6ebd9');r(18,2,9,9,'#d3e4e0');r(26,13,1,2,'#3f4540');return}
 }
 if(map){sprite(map,5,4,pal,2.4);if(word==='tiger'){r(7,13,2,5,'#766650');r(22,13,2,5,'#766650')}if(word==='panda'){r(5,5,5,5,'#63716b');r(21,5,5,5,'#63716b');r(11,14,3,3,'#63716b');r(21,14,3,3,'#63716b')}if(word==='penguin'){r(11,17,13,10,'#eee7d5');r(13,27,5,2,'#d2b27d')}}
 }
 function object(word){
 if(['book','shoe','ball','heart'].includes(word)){sprite(pixelSprites[word],4,5,palette,2.6);return}
 if(word==='cup'){food('cup');return}
 const dark='#6b7b7e',light='#d4dacc',blue='#95b8bf',wood='#b79a7d';
 if(word==='house'){poly('2,14 16,1 31,14','#ad8991');r(6,14,22,17,'#e3d2b6');r(9,17,6,7,'#8baeb7');r(20,20,5,11,'#8f7b68');r(19,25,1,1,'#e5ce8c')}
 else if(['chair','table','bed'].includes(word)){if(word==='chair'){r(6,3,19,16,wood);r(7,5,16,3,'#ceb89b');r(4,19,24,4,'#c6af90');r(6,22,3,10,dark);r(24,22,3,10,dark)}if(word==='table'){r(1,9,30,5,wood);r(3,14,3,17,dark);r(26,14,3,17,dark);r(2,9,28,1,'#dbc7a9')}if(word==='bed'){r(1,13,30,14,'#879cae');r(2,12,10,6,'#f2e8d0');r(13,13,17,12,'#b8b6ce');r(1,25,30,3,'#8d7e78');r(2,27,3,4,dark);r(26,27,3,4,dark)}}
 else if(['bottle'].includes(word)){r(12,2,9,4,'#9aa98e');r(13,6,7,4,light);r(9,10,15,20,'#a7c9c6');r(10,17,13,9,'#d8e0b9');r(11,11,2,17,'#fff6');r(12,19,9,2,'#9aad8f')}
 else if(['plate','bowl'].includes(word)){r(2,10,29,13,light);r(5,6,23,21,light);r(8,9,17,15,'#b8c6b8');r(10,11,13,11,'#dde1cb');if(word==='bowl'){r(3,11,27,7,'#d6d8be');poly('3,17 30,17 25,29 9,29',blue);r(10,28,14,3,dark)}}
 else if(['spoon','fork','knife','pen','pencil'].includes(word)){r(14,12,4,19,dark);if(word==='spoon'){r(11,2,10,13,light);r(9,5,14,7,light);r(12,4,7,6,'#b9c7c3')}if(word==='fork'){r(10,8,12,6,light);for(let i=0;i<3;i++)r(10+i*5,1,2,10,light)}if(word==='knife'){poly('14,2 22,2 22,17 14,17',light);r(14,20,4,10,wood)}if(['pen','pencil'].includes(word)){r(13,4,6,24,word==='pen'?blue:'#dec288');poly('13,28 19,28 16,33','#d7ba96');r(15,32,2,2,dark);r(13,0,6,4,'#bb9cac');r(14,5,1,21,'#fff5')}}
 else if(word==='lamp'){poly('9,3 24,3 31,16 2,16','#d8cb9c');r(15,16,3,13,dark);r(8,29,18,3,wood);r(12,4,3,9,'#f4e5b4')}
 else if(word==='clock'){r(4,5,24,23,dark);r(7,2,18,29,dark);r(7,7,18,19,light);r(9,5,14,23,light);r(16,9,1,9,dark);r(16,17,7,1,dark);r(15,16,3,3,'#b08c79');r(16,6,1,2,dark);r(16,25,1,2,dark)}
 else if(word==='key'){r(4,5,14,14,'#d4bc83');r(7,8,8,8,c1);r(15,16,4,15,'#d4bc83');r(19,24,6,3,'#d4bc83');r(19,29,4,2,'#d4bc83')}
 else if(word==='bag'){r(5,10,24,21,'#b39b8a');r(10,3,14,9,'#8b7b6b');r(13,6,8,5,c1);r(7,13,20,16,'#d1b59a');r(12,19,11,8,'#b49a83');r(17,21,2,2,'#e3cf9c')}
 else if(['paper','phone','computer','camera'].includes(word)){if(word==='paper'){r(7,1,21,31,'#eee6d2');r(7,1,2,31,'#d1c5ac');for(let i=0;i<5;i++)r(12,9+i*4,12-i%2*3,1,'#a5b0a5');poly('22,1 28,7 22,7','#c3c9b8')}if(word==='phone'){r(8,0,18,33,dark);r(10,3,14,24,'#a1b9c9');r(14,2,6,1,'#425866');r(14,29,5,2,light);r(12,9,5,5,'#c4d1ad');r(19,16,3,3,'#c9a5bb')}if(word==='computer'){r(1,3,30,21,dark);r(3,5,26,16,'#9fbec9');r(14,24,4,5,dark);r(8,29,17,2,dark);r(5,8,9,1,'#d6e6d5');r(5,11,16,1,'#d6e6d5');r(5,14,7,1,'#d6e6d5')}if(word==='camera'){r(1,10,31,19,dark);r(5,7,8,4,'#a8b7b5');r(22,8,6,2,'#cfb990');r(11,13,14,13,'#c6cfbe');r(14,15,9,9,'#5e7c90');r(17,18,3,3,'#b6d2d1');r(3,13,4,2,'#e1cf9b')}}
 else if(['door','window'].includes(word)){r(5,0,23,33,wood);r(8,3,17,27,word==='door'?'#c9b494':'#a8c9cc');r(22,19,2,2,'#706b57');if(word==='window'){r(15,3,2,27,'#e8dfc8');r(8,15,17,2,'#e8dfc8');r(3,30,27,3,'#e0d7bd')}}
 else if(word==='hat'){r(8,8,18,16,'#c7b285');r(2,23,30,5,'#dac89e');r(8,19,18,3,'#a58b83');r(12,10,4,7,'#e8d5ad')}
 else if(word==='shirt'){poly('8,3 13,3 16,6 20,3 25,3 33,11 28,16 24,13 24,31 8,31 8,13 4,16 0,11','#a1b7c7');r(15,7,2,22,'#819cad');for(let i=0;i<4;i++)r(17,11+i*5,1,1,'#e8e5d4');r(20,12,3,5,'#c4d1ce')}
 else if(word==='bicycle'){r(0,17,12,12,dark);r(2,19,8,8,c1);r(21,17,12,12,dark);r(23,19,8,8,c1);line(6,23,13,10,'#bb8d89',2);line(13,10,19,23,'#bb8d89',2);line(6,23,19,23,'#bb8d89',2);line(19,23,24,10,'#bb8d89',2);line(13,10,24,10,'#bb8d89',2);line(24,10,27,23,'#bb8d89',2);r(10,7,7,2,dark);r(23,5,6,2,dark);r(23,7,2,4,dark)}
 }
 function nature(word){
 if(['red','green','blue'].includes(word)){r(5,7,22,22,{red:'#cc7e80',green:'#83a580',blue:'#83a9c9'}[word]);r(8,4,16,28,{red:'#cc7e80',green:'#83a580',blue:'#83a9c9'}[word]);r(9,8,4,8,'#fff4');return}
 if(word==='tree'||word==='forest'){if(word==='forest'){tree(-2,4,.7);tree(18,8,.65)}tree(6,0,.9);return}
 if(['flower','leaf','fire'].includes(word)){sprite(pixelSprites[word],3,2,palette,2.7);return}
 if(word==='sun'){r(7,9,19,16,'#e4c487');r(10,6,13,22,'#ebd49c');for(let i=0;i<4;i++){r(15,0+i*30,2,4,'#d4b779');r(i*29,15,4,2,'#d4b779')}r(11,10,3,4,'#f5e6b7')}
 else if(word==='moon'){poly('17,1 8,6 3,17 7,27 17,31 29,25 21,25 13,20 11,12 15,5','#e6d5aa')}
 else if(word==='star'){sprite(['...y...','..yyy..','yyyyyyy','.yyyyy.','..yyy..','.yy.yy.'],2,1,palette,4)}
 else if(['cloud','rain','snow','wind','lightning'].includes(word)){r(2,9,30,11,'#e1e9df');r(8,4,18,18,'#e9ede1');r(12,1,10,23,'#e9ede1');if(word==='rain')for(let i=0;i<4;i++)r(5+i*7,25+i%2*3,2,5,'#86adbc');if(word==='snow')for(let i=0;i<3;i++){r(6+i*10,26,1,7,'#e5eef0');r(3+i*10,29,7,1,'#e5eef0')}if(word==='lightning')poly('16,18 23,18 18,25 23,25 11,35 15,27 10,27','#e2c88c');if(word==='wind'){for(let i=0;i<3;i++)r(-2+i*3,25+i*3,26,1,'#d4e1db')}}
 else if(word==='rainbow'){let cols=['#cc969a','#ddba90','#e2d49c','#9eb995','#99bfc5','#b1a5ca'];cols.forEach((c,i)=>{let a=i*2;r(1+a,3+a,31-a*2,2,c);r(1+a,3+a,2,29-a,c);r(30-a,3+a,2,29-a,c)})}
 else if(['mountain','stone','ice'].includes(word)){poly('0,29 12,3 20,17 25,10 33,29',word==='ice'?'#a4c7d1':'#8b9b96');poly('6,16 12,3 18,14 13,12 10,17',word==='ice'?'#d5e4df':'#deded0');if(word==='stone'){r(1,0,33,18,c1);poly('2,26 8,16 23,12 31,22 28,30 6,31','#a5ada5');poly('8,16 23,12 18,24 2,26','#c5c9b8')}}
 else if(['grass','sand'].includes(word)){if(word==='grass'){for(let i=0;i<8;i++)poly(`${i*4},30 ${i*4-2},12 ${i*4+3},23 ${i*4+5},9 ${i*4+5},30`,i%2?'#90aa78':'#a6bb85')}else{poly('0,31 3,20 17,13 31,20 33,31','#dcc799');r(9,24,4,1,'#bca67c');r(22,25,3,1,'#bca67c')}}
 else if(word==='earth'){r(5,5,23,23,'#83a9bd');r(9,2,15,29,'#83a9bd');r(2,9,29,15,'#83a9bd');poly('6,9 13,6 19,10 16,16 12,16 13,22 8,18','#a2b78c');poly('22,13 28,16 26,23 20,24 18,18','#a2b78c')}
 else if(['sea','river','lake','beach','island','water'].includes(word)){for(let i=0;i<4;i++)r(0,12+i*5,33,4,i%2?'#8eb9c4':'#9ec8ca');for(let i=0;i<8;i++)r((i*7)%28,14+i%4*5,4,1,'#d4e2d5');if(word==='island'||word==='beach'){poly('2,25 18,16 31,21 26,29 6,31','#dfcba0');if(word==='island'){r(16,6,2,15,'#a58b65');poly('17,6 5,4 7,9 16,8 12,0 19,4 27,0 26,6 32,9 22,8','#8aa778')}}if(word==='water'){r(9,3,17,27,'#c8ded45c');r(9,29,17,2,'#dee8dc');r(10,5,2,23,'#eef3dd')}}
 else if(word==='sky'){r(3,10,27,8,'#dbe9dc');r(9,6,16,15,'#dbe9dc');r(22,0,7,7,'#ead69f')}
 }
 function person(word){let emotion=t==='feeling',coat=p.color;let x=['run','fast','jump'].includes(word)?9:10,y=word==='jump'?0:5;let hair=word==='old'?'#c7c4b6':'#79665f';
 if(word==='sleep'){object('bed');r(5,12,8,6,'#e6c4a6');r(4,11,8,2,hair);line(6,15,9,15,'#574e4c');r(24,2,5,1,'#d6c9a3');r(28,3,1,3,'#d6c9a3');r(24,6,5,1,'#d6c9a3');return}
 if(word==='fly'){animal('bird');return}
 if(word==='swim'){r(-5,22,45,10,'#90b5c0');r(3,26,26,1,'#d5e4d9');y=10}
 let height=word==='tall'?3:word==='short'?-3:0;
 r(x,y,11,10,'#edc9ab');r(x-1,y-2,13,4,hair);r(x-1,y+1,2,7,hair);r(x+2,y+4,1,2,'#485057');r(x+8,y+4,1,2,'#485057');
 if(['happy','excited','smile','laugh','friendly','proud'].includes(word)){r(x+4,y+8,4,1,'#b07177');r(x+3,y+7,1,1,'#b07177');r(x+8,y+7,1,1,'#b07177')}else if(['sad','lonely','worried','cry'].includes(word)){r(x+4,y+7,4,1,'#b07177');r(x+3,y+8,1,1,'#b07177');r(x+1,y+7,1,4,'#83b2c3')}else if(['surprised','scared','sing'].includes(word)){r(x+5,y+7,2,3,'#936e69')}else r(x+4,y+8,4,1,'#b88c82');
 if(word==='angry'){line(x+1,y+2,x+4,y+3,'#695253');line(x+7,y+3,x+10,y+2,'#695253')}
 if(['shy','hot'].includes(word)){r(x,y+7,2,1,'#d99c9c');r(x+9,y+7,2,1,'#d99c9c')}
 r(x,y+11,12,9+height,coat);r(x+1,y+12,2,6,'#fff3');
 if(['run','walk','fast','dance','jump','play'].includes(word)){r(x-4,y+10,4,3,coat);r(x+12,y+7,4,3,coat);r(x-5,y+12,2,3,'#edc9ab');r(x+15,y+5,2,3,'#edc9ab');r(x-2,y+20,5,3,'#697685');r(x+8,y+20,4,7,'#697685');r(x-4,y+22,5,3,'#4f5b65');r(x+9,y+26,5,2,'#4f5b65')}
 else{r(x-3,y+13,3,7,coat);r(x+12,y+13,3,7,coat);r(x-3,y+20,3,3,'#edc9ab');r(x+12,y+20,3,3,'#edc9ab');r(x+1,y+20+height,4,6,'#727c8b');r(x+8,y+20+height,4,6,'#727c8b');r(x,y+26+height,5,2,'#4f5b65');r(x+8,y+26+height,5,2,'#4f5b65')}
 if(word==='young')r(x+3,y-1,7,2,'#b8c88c');if(word==='old'){r(x,y+4,4,3,'#ffffff45');r(x+6,y+4,4,3,'#ffffff45');r(x+16,y+17,1,13,'#9c876d')}
 if(['kind','friendly','give','help'].includes(word))sprite(pixelSprites.flower,24,15,palette,.8);
 if(['happy','excited','proud','brave'].includes(word))sprite(pixelSprites.heart,-3,0,palette,.7);
 if(['cold','scared','worried'].includes(word)){r(27,1,1,8,'#bdd5df');r(24,4,7,1,'#bdd5df')}
 if(['tired','sleepy','bored','calm','slow'].includes(word)){line(x+2,y+5,x+4,y+5,'#55565b');line(x+7,y+5,x+9,y+5,'#55565b');r(26,0,4,1,'#b6a8cb');r(29,1,1,2,'#b6a8cb');r(26,3,4,1,'#b6a8cb')}
 if(['hungry','eat'].includes(word)){r(x-2,y+17,16,2,'#e9d8b3');sprite(pixelSprites.bread,x,y+12,palette,.8)}
 if(['thirsty','drink'].includes(word)){r(x+10,y+10,6,7,'#d9e4d3');r(x+11,y+13,4,3,'#91bac3')}
 if(['sick','weak'].includes(word)){r(x+2,y+7,8,3,'#d8e0cf');r(26,6,3,12,'#e5dfce');r(27,12,1,5,'#bc8a8c')}
 if(word==='strong'){r(-2,10,3,10,'#839392');r(28,10,3,10,'#839392');line(-2,15,31,15,'#718181',2)}
 if(['read','write','learn','think','draw'].includes(word)){sprite(pixelSprites.book,0,18,palette,1.3);if(['write','draw'].includes(word))line(19,17,15,25,'#9c846b',2);if(word==='think'){r(26,0,5,1,'#c4b5d6');r(30,1,1,4,'#c4b5d6');r(28,5,3,1,'#c4b5d6');r(28,8,1,1,'#c4b5d6')}}
 if(['listen','sing','dance','speak'].includes(word)){r(27,4,1,8,'#9a86b5');r(27,4,5,2,'#9a86b5');r(24,10,4,3,'#9a86b5');if(word==='listen'){r(x-2,y+1,2,7,'#697482');r(x+11,y+1,2,7,'#697482');r(x,y-3,12,2,'#697482')}}
 if(['cook','wash','clean'].includes(word)){r(0,26,33,4,'#b9aa94');if(word==='cook'){r(1,21,11,5,'#8a9c9b');r(2,19,9,2,'#bfcab9')}if(word==='wash'){r(1,20,10,5,'#a7bec3');r(4,14,5,2,'#899f9d');r(4,14,1,6,'#899f9d')}if(word==='clean')line(28,7,23,30,'#a48d71',2)}
 if(['open','close'].includes(word)){r(0,2,8,27,'#ae957c');r(1,4,6,23,word==='open'?'#73868a':'#d1b99b');r(6,18,1,2,'#e4d398')}
 if(word==='sit'){r(x-1,y+19,15,3,'#9f8d7b');r(x-1,y+22,2,8,'#9f8d7b')}
 }
 if(t==='animal')animal(w);else if(t==='food')food(w);else if(t==='daily')object(w);else if(t==='nature')nature(w);else person(w);
 out+='</g>';
 if(night)for(let i=0;i<5;i++)r(20+i*29,13+(i*7)%18,2,2,'#e7d7aa');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 112" shape-rendering="crispEdges" role="img" data-subject="${human?'person':t==='animal'?'animal':t==='nature'?'nature':'object'}" aria-label="${w} 像素${human?'人物':'主题'}插画">${out}</svg>`;
}
