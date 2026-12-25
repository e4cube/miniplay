'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import PortalIcon from './PortalIcon';
import styles from './PortalOnboarding.module.css';

const exhibits = [
  { slug: 'starlight-keeper', art: '/assets/covers/starlight-keeper.jpg', theme: 'star',
    zh: ['替星星点灯', '星岛探索', '提一盏灯，踏上浮空岛，把忘掉的旋律一段段找回来。'],
    en: ['Starlight Keeper', 'Island exploration', 'Carry a lantern across floating islands and piece together a forgotten melody.'] },
  { slug: 'street-downstairs', art: '/assets/covers/street-downstairs.webp', theme: 'street',
    zh: ['楼下那条街', '街区经营', '从自家楼下开始建，把小店、公园和刚解锁的街道连成一张地图。'],
    en: ['The Street Downstairs', 'Neighborhood builder', 'Start downstairs and grow shops, parks and new streets into one connected neighborhood.'] },
  { slug: 'jelly-worms', art: '/assets/covers/jelly-worms.webp', theme: 'jelly',
    zh: ['果冻虫回家', '轻巧解谜', '把软乎乎的果冻虫挪出死角，找到回家的那一步。'],
    en: ['Jelly Worms', 'Pocket puzzles', 'Wiggle the jelly worms out of tight corners and find the one move that gets them home.'] },
] as const;

export default function PortalOnboarding({ chinese }: { chinese: boolean }) {
  const [index, setIndex] = useState(0);
  const current = exhibits[index];
  const [title, genre, description] = current[chinese ? 'zh' : 'en'];
  const move = (delta: number) => setIndex(i => (i + delta + exhibits.length) % exhibits.length);
  return (
    <section className={styles.suite} data-theme={current.theme} aria-labelledby="showroom-title">
      <div className={styles.copy}>
        <p className={styles.eyebrow}><i /> GAMEVADO / {chinese ? '游戏展厅' : 'GAME SHOWROOM'}</p>
        <h1 id="showroom-title">{chinese ? <>下一局，<br /><em>去哪个世界？</em></> : <>Pick a world.<br /><em>Press play.</em></>}</h1>
        <div className={styles.caption} aria-live="polite" aria-atomic="true">
          <p className={styles.chapter}>{String(index + 1).padStart(2, '0')} <span /> {genre}</p>
          <h2>{title}</h2>
          <p className={styles.description}>{description}</p>
        </div>
        <div className={styles.actions}>
          <Link className={styles.play} href={(chinese ? '/zh' : '') + '/games/' + current.slug}>
            <PortalIcon size={17} />{chinese ? '进入游戏' : 'Play this game'}<span className={styles.sr}>：{title}</span>
          </Link>
          <a className={styles.skip} href="#discover">{chinese ? '跳过，浏览全部' : 'Skip to all games'} <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div className={styles.gallery} aria-label={chinese ? '选择展品' : 'Choose an exhibit'}>
        <div className={styles.stage}>
          <div className={styles.grid} aria-hidden="true" />
          <div className={styles.track}>
            {exhibits.map((item, i) => {
              const position = (i - index + exhibits.length) % exhibits.length;
              return <button key={item.slug} type="button" className={styles.exhibit} data-position={position}
                aria-pressed={index === i} aria-label={item[chinese ? 'zh' : 'en'][0]} onClick={() => setIndex(i)}>
                <span className={styles.face}>
                  <Image src={item.art} alt="" fill sizes="(max-width: 720px) 64vw, 460px"
                    preload={i === 0} />
                  <span className={styles.glass} />
                  <span className={styles.tileNo} aria-hidden="true">GV / 0{i + 1}</span>
                  <span className={styles.tileTitle} aria-hidden="true">{item[chinese ? 'zh' : 'en'][0]}</span>
                </span>
              </button>;
            })}
          </div>
        </div>
        <div className={styles.controls}>
          <button type="button" aria-label={chinese ? '上一个展品' : 'Previous exhibit'} onClick={() => move(-1)}><span aria-hidden="true">←</span></button>
          <span aria-hidden="true"><b>0{index + 1}</b> <i /> 0{exhibits.length}</span>
          <button type="button" aria-label={chinese ? '下一个展品' : 'Next exhibit'} onClick={() => move(1)}><span aria-hidden="true">→</span></button>
        </div>
      </div>
    </section>
  );
}
