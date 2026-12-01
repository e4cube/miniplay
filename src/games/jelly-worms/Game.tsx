"use client";

import {useState} from 'react';
import GameShell from '@/components/GameShell';
import {jellyWorms} from '@/data/jelly-worms';
import {useLocale} from '@/i18n/LocaleContext';

const playUrl = '/play/jelly-worms/index.html';

export default function Game() {
  const zh = useLocale() === 'zh-CN';
  const url = playUrl + (zh ? '?lang=zh' : '?lang=en');
  const [run, setRun] = useState(0);

  return (
    <GameShell game={jellyWorms} restart={() => setRun(value => value + 1)}>
      <div style={{width: '100%', display: 'grid', gap: 12}}>
        <iframe
          key={run}
          src={url}
          title={zh ? '果冻虫回家' : 'Jelly Worms'}
          allowFullScreen
          data-game-fullscreen-target
          style={{width: '100%', height: 'clamp(510px, 85dvh, 680px)', border: 0, borderRadius: 12}}
        />
        <a className="btn secondary" href={url} style={{justifySelf: 'start'}}>
          {zh ? '打开独立游戏画面' : 'Open standalone game'}
        </a>
      </div>
    </GameShell>
  );
}
