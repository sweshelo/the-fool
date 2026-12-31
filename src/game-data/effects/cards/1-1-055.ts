import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-055 ホワイトバニー
export const effects: CardEffects = {
  // ■チャージダンス
  // あなたのユニットが戦闘に勝利するたび、あなたのCPを+1する。
  onWin: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit) || stack.target.owner !== owner) return;

    await System.show(stack, 'チャージダンス', 'CP+1');
    Effect.modifyCP(stack, self, owner, 1);
  },
};
