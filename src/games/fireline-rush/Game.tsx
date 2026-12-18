'use client';
import ArcadeFrame from '../arcade-portrait/ArcadeFrame';
import {firelineRush} from '@/data/portrait-arcade';
export default function Game() { return <ArcadeFrame game={firelineRush} zhTitle="火力突围" />; }
