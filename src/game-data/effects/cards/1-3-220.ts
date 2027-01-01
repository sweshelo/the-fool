import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-220 ゴーストフェンサー
export const effects: CardEffects = {
  // ■退廃の剣
  // あなたがプレイヤーアタックを受けるたび、対戦相手のジョーカーゲージを5%減少させる。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner || !owner.opponent.joker.gauge) return;
    await System.show(stack, '退廃の剣', '相手のジョーカーゲージ-5%');
    Effect.modifyJokerGauge(stack, self, owner.opponent, -5);
  },
};
