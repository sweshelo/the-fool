import { effects as temperance1 } from './temperance-1';
import { effects as temperance2 } from './temperance-2';
import { effects as temperance3 } from './temperance-3';
import { Death } from './death';
import { DeathOmega } from './death-omega';
import { Justice } from './justice';
import { Strength } from './strength';
import { Chariot } from './the-chariot';
import { Devil } from './the-devil';
import { Emperor } from './the-emperor';
import { Empress } from './the-empress';
import { Hermit } from './the-hermit';
import { HighPriestess } from './the-high-priestess';
import { Lovers } from './the-lovers';
import { Magician } from './the-magician';
import { Moon } from './the-moon';
import { Star } from './the-star';
import { Tower } from './the-tower';
import type { CardEffects } from '../schema/types';

export const jokerEffects: Record<string, CardEffects | undefined> = {
  'リトル・ミクスチャー': temperance1,
  'ツイン・ゴブレット': temperance2,
  'イーブン・スケール': temperance3,
  ...Death,
  ...DeathOmega,
  ...Justice,
  ...Strength,
  ...Chariot,
  ...Devil,
  ...Emperor,
  ...Empress,
  ...Hermit,
  ...HighPriestess,
  ...Lovers,
  ...Magician,
  ...Moon,
  ...Star,
  ...Tower,
};
