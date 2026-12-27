'use client';
import {useState} from 'react';
import GameShell from '@/components/GameShell';
import {candyBumper} from '@/data/candy-bumper';
import {useLocale} from '@/i18n/LocaleContext';
const playUrl='/play/candy-bumper/index.html';
export default function Game(){
  const zh=useLocale()==='zh-CN';
  const [run,setRun]=useState(0);
  return <GameShell game={candyBumper} restart={()=>setRun(value=>value+1)}>
    <div style={{width:'100%',display:'grid',gap:12}}>
      <iframe key={run} src={playUrl} title={zh?'糖果碰碰车':'Candy Bumper Cars'} allowFullScreen data-game-fullscreen-target
        style={{width:'100%',aspectRatio:'16 / 9',border:0,borderRadius:12,background:'#342538'}} />
      <a className="btn secondary" href={playUrl} style={{justifySelf:'start'}}>{zh?'打开独立试玩页（手机横屏）':'Open standalone game (landscape)'}</a>
    </div>
  </GameShell>;
}
