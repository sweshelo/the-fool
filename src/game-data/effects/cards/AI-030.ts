import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-030 喝采なき千秋楽
// ■喝采なき千秋楽
// 対戦相手のユニットがアタックした時、あなたの捨札にカードが10枚以上ある場合、アタックしているユニットと同じレベルのユニットを全て破壊する。
export const effects: CardEffects = {
  checkAttack: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.owner === opponent &&
      owner.trash.length >= 10
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(
      stack,
      '喝采なき千秋楽',
      'アタック中のユニットと同じレベルのユニットを全て破壊'
    );
    for (const unit of [...owner.field, ...opponent.field])
      if (unit.lv === target.lv) Effect.break(stack, self, unit);
  },
};
