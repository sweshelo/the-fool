import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-060 アドバンスエネルギー
export const effects: CardEffects = {
  // ■アドバンスエネルギー
  // あなたのユニットが戦闘に勝利した時、CPを+2する。
  checkWin: stack => stack.target instanceof Unit && stack.target.owner === stack.processing.owner,
  onWin: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'アドバンスエネルギー', 'CP+2');
    Effect.modifyCP(stack, self, owner, 2);
  },
};
