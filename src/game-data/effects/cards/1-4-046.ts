import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-046 アルカナの墓標
export const effects: CardEffects = {
  // ■アルカナの墓標
  // 対戦相手のターン開始時、対戦相手の手札が6枚以下の場合、対戦相手のジョーカーゲージを20%減少させる。対戦相手はカードを1枚引く。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.hand.length <= 6,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'アルカナの墓標', '相手のジョーカーゲージ-20%\n相手はカードを1枚引く');
    Effect.modifyJokerGauge(stack, stack.processing, owner.opponent, -20);
    EffectTemplate.draw(owner.opponent, stack.core);
  },
};
