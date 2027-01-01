import type { Card } from './card';

/** 同じ解決範囲の中で後続の発動を止める。戦闘では攻撃・ブロック・戦闘で共有する。 */
export interface EffectResolution {
  parry?: Parry;
}

export class Parry {
  card: Card;
  constructor(card: Card) {
    this.card = card;
  }
}
