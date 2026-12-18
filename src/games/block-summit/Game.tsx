'use client';
import ArcadeFrame from '../arcade-portrait/ArcadeFrame';
import {blockSummit} from '@/data/portrait-arcade';
export default function Game() { return <ArcadeFrame game={blockSummit} zhTitle="方块登顶" />; }
