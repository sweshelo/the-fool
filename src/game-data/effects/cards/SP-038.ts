import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-038 貴公子ZERO
export const effects: CardEffects = {
  // ■再戦の誓い
  // このユニットが効果によって破壊された時、このユニットは手札に戻る。
  // ■ノブレス・オブリージュ
  // このユニットがフィールドに出た時、対戦相手の手札とトリガーゾーンにあるカードが合わせて4枚以上ある場合、対戦相手は自分の手札を1枚選んで捨てる。
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!EffectHelper.isBreakByEffect(stack)) return;

    await System.show(stack, '再戦の誓い', '自身を手札に戻す');
    Effect.bounce(stack, self, self, 'hand');
  },

  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!opponent.hand.length || opponent.hand.length + opponent.trigger.length < 4) return;

    await System.show(stack, 'ノブレス・オブリージュ', '相手は手札を1枚選んで捨てる');
    const [card] = await EffectHelper.selectCard(
      stack,
      opponent,
      opponent.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, self, card);
  },
};
