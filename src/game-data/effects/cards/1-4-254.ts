import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-254 黄泉国の門
export const effects: CardEffects = {
  // ■黄泉国の門
  // あなたのユニットがフィールドに出た時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】対戦相手のトリガーゾーンにあるカードを1枚ランダムで手札に戻す。
  // 【レベル2】対戦相手のトリガーゾーンにあるカードを2枚ランダムで手札に戻す。
  // 【レベル3】対戦相手のトリガーゾーンにあるカードを2枚ランダムでデッキに戻す。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.trigger.length > 0;
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const opponent = self.owner.opponent;
    switch (self.lv) {
      case 1: {
        await System.show(stack, '黄泉国の門', 'トリガーゾーンを1枚手札に戻す');
        const [card] = EffectHelper.random(opponent.trigger);
        if (card) Effect.bounce(stack, self, card, 'hand');
        break;
      }
      case 2: {
        await System.show(stack, '黄泉国の門', 'トリガーゾーンを2枚手札に戻す');
        for (const card of EffectHelper.random(opponent.trigger, 2))
          Effect.bounce(stack, self, card, 'hand');
        break;
      }
      case 3: {
        await System.show(stack, '黄泉国の門', 'トリガーゾーンを2枚デッキに戻す');
        for (const card of EffectHelper.random(opponent.trigger, 2))
          Effect.bounce(stack, self, card, 'deck');
        break;
      }
    }
  },
};
