import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-066 反撃の狼煙
export const effects: CardEffects = {
  // ■反撃の狼煙
  // あなたがプレイヤーアタックを受けた時、あなたのCPを+4する。
  checkPlayerAttack: stack => stack.target?.id === stack.processing.owner.id,
  onPlayerAttack: async (stack: StackWithCard) => {
    await System.show(stack, '反撃の狼煙', 'CP+4');
    Effect.modifyCP(stack, stack.processing, stack.processing.owner, 4);
  },
};
