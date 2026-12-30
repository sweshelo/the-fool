import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-157 バックドラフト
export const effects: CardEffects = {
  // ■バックドラフト
  // あなたの赤属性ユニットが破壊された時、全てのユニットに4000ダメージを与える。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.target.catalog.color === Color.RED &&
    stack.core.players.flatMap(player => player.field).some(unit => !unit.leaving),
  onBreak: async (stack: StackWithCard) => {
    await System.show(stack, 'バックドラフト', '全ユニットに4000ダメージ');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => !unit.leaving))
      Effect.damage(stack, stack.processing, unit, 4000);
  },
};
