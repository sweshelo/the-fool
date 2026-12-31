import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-084 スチームバク
export const effects: CardEffects = {
  // ■チャージ
  // 対戦相手のターン開始時、あなたのCPを+1する。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner.opponent) return;

    await System.show(stack, 'チャージ', 'CP+1');
    Effect.modifyCP(stack, self, owner, 1);
  },
};
