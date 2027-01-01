import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-034 アルカナシャイニング
export const effects: CardEffects = {
  // ■アルカナシャイニング
  // 対戦相手がジョーカーカードの効果を発動した時、あなたのジョーカーゲージを30%増加させる。
  checkJoker: stack => stack.source === stack.processing.owner.opponent,

  onJoker: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, 'アルカナシャイニング', 'ジョーカーゲージ+30%');
    Effect.modifyJokerGauge(stack, self, self.owner, 30);
  },
};
