"use client";

import {useState} from 'react';
import GameShell from '@/components/GameShell';
import {wordlings} from '@/data/wordlings-english-cards';
import {useLocale} from '@/i18n/LocaleContext';

const playUrl = '/play/wordlings-english-cards/index.html';

export default function Game() {
  const zh = useLocale() === 'zh-CN';
  const [run, setRun] = useState(0);

  return (
    <GameShell game={wordlings} restart={() => setRun(value => value + 1)}>
      <div style={{width: '100%', display: 'grid', gap: 12}}>
        <iframe
          key={run}
          src={playUrl}
          title={zh ? '单词奇遇' : 'Wordlings'}
          allowFullScreen
          data-game-fullscreen-target
          style={{width: '100%', height: 'clamp(560px, 90dvh, 820px)', border: 0, borderRadius: 12, scrollMarginTop: 72}}
        />
        <a className="btn secondary" href={playUrl} style={{justifySelf: 'start'}}>
          {zh ? '打开独立游戏画面' : 'Open standalone game'}
        </a>
      </div>
    </GameShell>
  );
}
