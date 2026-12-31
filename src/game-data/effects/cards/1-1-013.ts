import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-013 黒ずきんちゃん
export const effects: CardEffects = {
  // ■ロスト
  // このユニットがアタックした時、お互いのプレイヤーは手札を1枚ランダムで捨てる。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.hand.length && !owner.opponent.hand.length) return;

    await System.show(stack, 'ロスト', 'お互いに手札を1枚ランダムで捨てる');
    for (const player of [owner, owner.opponent]) {
      const [card] = EffectHelper.random(player.hand);
      if (card) Effect.handes(stack, self, card);
    }
  },
};
