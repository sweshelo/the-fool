import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-064 明鏡止水
export const effects: CardEffects = {
  // ■明鏡止水
  // あなたのターン終了時、あなたのCPを+3する。
  checkTurnEnd: stack => stack.source === stack.processing.owner,
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '明鏡止水', 'CP+3');
    Effect.modifyCP(stack, self, owner, 3);
  },
};
