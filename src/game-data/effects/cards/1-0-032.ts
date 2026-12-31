import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-032 中忍月影
export const effects: CardEffects = {
  // ■ロスト
  // このユニットがプレイヤーアタックに成功した時、対戦相手は手札を1枚ランダムで捨てる。
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const [card] = EffectHelper.random(self.owner.opponent.hand);
    if (!card) return;

    await System.show(stack, 'ロスト', '手札を1枚破壊');
    Effect.break(stack, self, card);
  },
};
