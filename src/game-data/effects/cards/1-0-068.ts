import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-068 移動要塞
export const effects: CardEffects = {
  // ■移動要塞
  // 対戦相手のターン開始時、ターン終了時まであなたの全てのユニットのBPを+1000する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner.opponent && owner.field.length > 0;
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '移動要塞', '味方全体のBP+1000');
    owner.field.forEach(unit =>
      Effect.modifyBP(stack, self, unit, 1000, { event: 'turnEnd', count: 1 })
    );
  },
};
