import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-094 解呪
export const effects: CardEffects = {
  // ■解呪
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手に1ライフダメージを与える。
  checkPlayerAttack: stack => stack.target === stack.processing.owner.opponent,
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '解呪', '相手に1ライフダメージ');
    Effect.modifyLife(stack, self, owner.opponent, -1);
  },
};
