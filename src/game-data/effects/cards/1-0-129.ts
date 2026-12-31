import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-129 ビンテージワイン
export const effects: CardEffects = {
  // ■ビンテージワイン
  // あなたのターン開始時、ターン終了時まであなたの全てのユニットのBPを+2000する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.field.length > 0;
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ビンテージワイン', '味方全体のBP+2000');
    owner.field.forEach(unit =>
      Effect.modifyBP(stack, self, unit, 2000, { event: 'turnEnd', count: 1 })
    );
  },
};
