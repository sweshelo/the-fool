import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-049 アルカナブレイク
export const effects: CardEffects = {
  // ■アルカナブレイク
  // 対戦相手のターン開始時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】対戦相手のジョーカーゲージを20%減少させる。
  // 【レベル2】対戦相手のジョーカーゲージを25%減少させる。
  // 【レベル3】対戦相手のジョーカーゲージを30%減少させる。あなたはカードを1枚引く。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    (stack.processing.owner.opponent.joker.gauge > 0 || stack.processing.lv === 3),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    switch (stack.processing.lv) {
      case 1:
        await System.show(stack, 'アルカナブレイク', '相手のジョーカーゲージ-20%');
        Effect.modifyJokerGauge(stack, stack.processing, owner.opponent, -20);
        break;
      case 2:
        await System.show(stack, 'アルカナブレイク', '相手のジョーカーゲージ-25%');
        Effect.modifyJokerGauge(stack, stack.processing, owner.opponent, -25);
        break;
      case 3:
        await System.show(stack, 'アルカナブレイク', '相手のジョーカーゲージ-30%\nカードを1枚引く');
        Effect.modifyJokerGauge(stack, stack.processing, owner.opponent, -30);
        EffectTemplate.draw(owner, stack.core);
        break;
    }
  },
};
