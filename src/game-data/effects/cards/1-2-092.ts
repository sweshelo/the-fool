import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-092 輪廻転生
export const effects: CardEffects = {
  // ■輪廻転生
  // あなたのターン開始時、あなたの全てのユニットを破壊する。そうした場合、あなたの捨札からこの効果によって破壊したユニット数と同じだけカードをランダムで手札に加える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.field.length > 0;
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '輪廻転生', '味方全体を破壊\n捨札から[破壊したユニット数×1]枚回収');
    for (const target of owner.field) Effect.break(stack, self, target);
    const count = owner.field.filter(unit => unit.leaving?.destination === 'trash').length;
    for (const card of EffectHelper.random(owner.trash, count))
      Effect.move(stack, self, card, 'hand');
  },
};
