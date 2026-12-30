import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-145 尊い犠牲
export const effects: CardEffects = {
  // ■尊い犠牲
  // 対戦相手のターン時、あなたのユニットが破壊された時、対戦相手の全てのユニットのレベルを+1する。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.core.getTurnPlayer() === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.field.some(unit => !unit.leaving && unit.lv < 3),
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '尊い犠牲', '敵全体のレベル+1');
    for (const unit of owner.opponent.field.filter(unit => !unit.leaving))
      Effect.clock(stack, stack.processing, unit, 1);
  },
};
