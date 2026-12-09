"use client";
import {useState} from 'react';
import GameShell from '@/components/GameShell';
import {gameBySlug} from '@/data/games';
import {useLocale} from '@/i18n/LocaleContext';
export default function Game(){
 const zh=useLocale()==='zh-CN';
 const [run,setRun]=useState(0);
 const url='/play/apocalypse30/index.html';
 return <GameShell game={gameBySlug('apocalypse30')!} restart={()=>setRun(n=>n+1)}>
 <section style={{width:'100%',maxWidth:540,margin:'auto'}}>
 <p style={{padding:8}}>{zh?'手机竖屏体验 · 进度保存在本机':'Portrait play · Chinese interface · local saves'}</p>
 <a className="btn" href={url}>{zh?'打开完整游戏':'Open full game'}</a>
 <iframe key={run} src={url} title={zh?'末日前30天':'Last 30 Days'} allow="fullscreen" allowFullScreen data-game-fullscreen-target style={{display:'block',width:'100%',height:'min(85dvh,900px)',minHeight:540,border:0,borderRadius:12,marginTop:12}}/>
 </section></GameShell>
}
