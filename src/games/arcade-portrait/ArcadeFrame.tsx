'use client';
import {useState} from 'react';
import GameShell from '@/components/GameShell';
import type {Game} from '@/data/games';
import {useLocale} from '@/i18n/LocaleContext';
export default function ArcadeFrame({game,zhTitle}:{game:Game;zhTitle:string}){
 const [run,setRun]=useState(0);
 const zh=useLocale()==='zh-CN';
 const url='/play/'+game.slug+'/index.html';
 return <GameShell game={game} restart={()=>setRun(n=>n+1)}>
  <section style={{width:'100%',maxWidth:520,margin:'auto'}}>
    <a className="btn secondary" href={url}>{zh?'打开独立游戏画面':'Open standalone game'}</a>
    <iframe key={run} src={url} title={zh?zhTitle:game.title} allowFullScreen data-game-fullscreen-target
      style={{width:'100%',height:'clamp(520px, 84dvh, 840px)',border:0,borderRadius:12,display:'block',marginTop:10}}/>
  </section>
 </GameShell>;
}
