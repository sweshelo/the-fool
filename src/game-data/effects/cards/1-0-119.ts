import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-119 最期の門
export const effects: CardEffects = {
  // ■最期の門
  // 対戦相手のターン開始時、あなたのライフが3以下の場合、ターン終了時まであなたの全てのユニットのBPを+10000する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner.opponent && owner.life.current <= 3 && owner.field.length > 0;
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '最期の門', '味方全体のBP+10000');
    owner.field.forEach(unit =>
      Effect.modifyBP(stack, self, unit, 10000, { event: 'turnEnd', count: 1 })
    );
  },
};
