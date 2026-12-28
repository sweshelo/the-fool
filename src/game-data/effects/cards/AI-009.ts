import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-009 飛び火注意報
// ■飛び火注意報
// 対戦相手のユニットがフィールドに出た時、それに4000ダメージを与える。フィールドに出たユニットのBPが4000以下の場合、対戦相手のトリガーゾーンにあるカードをランダムで1枚破壊する。
export const effects: CardEffects = {
  checkDrive: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.owner === opponent
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    const target = stack.target;
    if (!(target instanceof Unit)) return;
    const triggers = owner.opponent.trigger;
    await EffectHelper.combine(stack, [
      {
        title: '飛び火注意報',
        description: '4000ダメージ',
        effect: () => Effect.damage(stack, self, target, 4000),
      },
      {
        title: '飛び火注意報',
        description: 'トリガーゾーンのカードを1枚破壊',
        condition: target.currentBP <= 4000 && triggers.length > 0,
        effect: () =>
          EffectHelper.random(triggers).forEach(card => Effect.break(stack, self, card)),
      },
    ]);
  },
};
