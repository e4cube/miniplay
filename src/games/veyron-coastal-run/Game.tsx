"use client";

import {useState} from 'react';
import GameShell from '@/components/GameShell';
import {veyronCoastalRun} from '@/data/veyron-coastal-run';
import {useLocale} from '@/i18n/LocaleContext';

const playUrl = '/play/veyron-coastal-run/index.html';

export default function Game() {
  const zh = useLocale() === 'zh-CN';
  const [run, setRun] = useState(0);

  return (
    <GameShell game={veyronCoastalRun} restart={() => setRun(value => value + 1)}>
      <div style={{width: '100%', display: 'grid', gap: 12}}>
        <iframe
          key={run}
          src={playUrl}
          title={zh ? 'VEYRON · 海岸疾驰' : 'VEYRON · Coastal Run'}
          allowFullScreen
          data-game-fullscreen-target
          style={{width: '100%', height: 'clamp(440px, 65vw, 700px)', border: 0, borderRadius: 12}}
        />
        <a className="btn secondary" href={playUrl} style={{justifySelf: 'start'}}>
          {zh ? '打开独立游戏画面' : 'Open standalone game'}
        </a>
      </div>
    </GameShell>
  );
}
