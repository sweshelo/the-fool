import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-040 豊穣の風車
export const effects: CardEffects = {
  // ■豊穣の風車
  // あなたのターン開始時、CPを+1する。
  checkTurnStart: stack => stack.source === stack.processing.owner,
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '豊穣の風車', 'CP+1');
    Effect.modifyCP(stack, self, owner, 1);
  },
};
