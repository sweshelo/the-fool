import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-062 恨みの眼差し
export const effects: CardEffects = {
  // ■恨みの眼差し
  // あなたのユニットが破壊された時、対戦相手の手札が2枚以下の場合、対戦相手の全てのレベル2以上のユニットを破壊する。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    stack.processing.owner.opponent.hand.length <= 2 &&
    stack.processing.owner.opponent.field.some(unit => unit.lv >= 2),
  onBreak: async (stack: StackWithCard) => {
    await System.show(stack, '恨みの眼差し', 'レベル2以上の敵ユニットを全て破壊');
    for (const unit of stack.processing.owner.opponent.field.filter(unit => unit.lv >= 2))
      Effect.break(stack, stack.processing, unit);
  },
};
