import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-131 紅塵のタナトス
export const effects: CardEffects = {
  // ■憎悪の連鎖
  // このユニットがフィールドに出た時、対戦相手の全てのユニットに1000ダメージを与える。
  // このユニット以外のあなたのユニットが破壊されるたび、対戦相手のユニットを1体選ぶ。それに3000ダメージを与える。
  // このユニットが破壊された時、BPが一時的に減少している対戦相手のユニットを1体選ぶ。それを破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.opponent.field.length) return;

    await System.show(stack, '憎悪の連鎖', '相手全体に1000ダメージ');
    for (const target of owner.opponent.field) Effect.damage(stack, self, target, 1000);
  },

  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.target instanceof Unit) ||
      stack.target === self ||
      stack.target.owner !== owner ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;

    await System.show(stack, '憎悪の連鎖', '3000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 3000);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      !unit.leaving && unit.owner === owner.opponent && unit.currentBP < unit.bp;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, '憎悪の連鎖', '一時的にBPが減少しているユニットを破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
