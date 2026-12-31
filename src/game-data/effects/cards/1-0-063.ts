import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-063 マネーゲーム
export const effects: CardEffects = {
  // ■マネーゲーム
  // あなたのユニットがプレイヤーアタックに成功した時、あなたのCPを+2する。
  checkPlayerAttack: stack => stack.target === stack.processing.owner.opponent,
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'マネーゲーム', 'CP+2');
    Effect.modifyCP(stack, self, owner, 2);
  },
};
