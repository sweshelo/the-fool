import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-219 ミストアーチャー
export const effects: CardEffects = {
  // ■略命の魔弓
  // このユニットがアタックした時、対戦相手は自分の手札を1枚選んで捨てる。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!opponent.hand.length) return;
    await System.show(stack, '略命の魔弓', '相手は手札を1枚選んで捨てる');
    const [card] = await EffectHelper.selectCard(
      stack,
      opponent,
      opponent.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, self, card);
  },
};
