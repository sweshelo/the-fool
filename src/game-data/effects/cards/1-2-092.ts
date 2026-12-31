import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-092 輪廻転生
export const effects: CardEffects = {
  // ■輪廻転生
  // あなたのターン開始時、あなたの全てのユニットを破壊する。そうした場合、あなたの捨札からこの効果によって破壊したユニット数と同じだけカードをランダムで手札に加える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.field.some(unit => !unit.leaving);
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '輪廻転生', '自ユニットを全て破壊\n破壊した数だけ捨札から回収');
    const targets = owner.field.filter(unit => !unit.leaving);
    for (const target of targets) Effect.break(stack, self, target);
    const count = targets.filter(unit => unit.leaving?.destination === 'trash').length;
    const slots = stack.core.room.rule.player.max.hand - owner.hand.length;
    for (const card of EffectHelper.random(owner.trash, Math.min(slots, count)))
      Effect.move(stack, self, card, 'hand');
  },
};
