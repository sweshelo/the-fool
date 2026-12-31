import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-020 ハントレス
export const effects: CardEffects = {
  // ■チャージ
  // このユニットがプレイヤーアタックに成功した時、あなたのCPを+1する。
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'チャージ', 'CP+1');
    Effect.modifyCP(stack, self, owner, 1);
  },
};
