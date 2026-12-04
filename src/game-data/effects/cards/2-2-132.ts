import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■勝利への方程式
  // あなたのターン開始時、あなたのCPが10以上の場合、あなたのジョーカーゲージを50%増加する。
  checkTurnStart: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return stack.source.id === owner.id && owner.cp.current >= 10;
  },

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    await System.show(stack, '勝利への方程式', 'ジョーカーゲージ+50%');
    Effect.modifyJokerGauge(stack, stack.processing, stack.processing.owner, 50);
  },
};
