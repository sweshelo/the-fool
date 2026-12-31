import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-128 金の卵
export const effects: CardEffects = {
  // ■金の卵
  // あなたのターン開始時、あなたのライフが3以下の場合、CPを+3する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.life.current <= 3;
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '金の卵', 'CP+3');
    Effect.modifyCP(stack, self, owner, 3);
  },
};
