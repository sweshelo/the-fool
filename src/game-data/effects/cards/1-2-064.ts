import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-064 破滅のギャンブラー
export const effects: CardEffects = {
  // ■破滅のギャンブラー
  // あなたがプレイヤーアタックを受けた時、対戦相手のCPを-2する。
  checkPlayerAttack: stack => stack.target?.id === stack.processing.owner.id,
  onPlayerAttack: async (stack: StackWithCard) => {
    await System.show(stack, '破滅のギャンブラー', '対戦相手のCP-2');
    Effect.modifyCP(stack, stack.processing, stack.processing.owner.opponent, -2);
  },
};
