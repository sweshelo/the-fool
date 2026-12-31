import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-110 暗雲のイーリス
export const effects: CardEffects = {
  // ■天使の憂鬱
  // あなたの【天使】ユニットがプレイヤーアタックに成功した時、対戦相手は自分の手札を1枚選んで捨てる。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (
      stack.target !== opponent ||
      !(stack.source instanceof Unit) ||
      !stack.source.catalog.species?.includes('天使') ||
      !opponent.hand.length
    )
      return;
    await System.show(stack, '天使の憂鬱', '相手は手札を1枚選んで捨てる');
    const [card] = await EffectHelper.selectCard(
      stack,
      opponent,
      opponent.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, self, card);
  },
};
