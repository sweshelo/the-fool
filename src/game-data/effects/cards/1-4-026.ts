import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-026 RONIN
export const effects: CardEffects = {
  // ■辻斬りの刃
  // あなたのターン開始時、ラウンド数が奇数の場合、ターン終了時までこのユニットのBPを+4000し、【貫通】を与える。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || stack.core.round % 2 === 0) return;
    await System.show(stack, '辻斬りの刃', 'BP+4000\n【貫通】を得る');
    Effect.modifyBP(stack, self, self, 4000, { event: 'turnEnd', count: 1 });
    Effect.keyword(stack, self, self, '貫通', { event: 'turnEnd', count: 1 });
  },
};
