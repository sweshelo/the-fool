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
    const owner = self.owner;
    const count = self.lv === 1 ? 1 : 2;
    const location = self.lv === 3 ? 'deck' : 'hand';

    await System.show(
      stack,
      '黄泉国の門',
      `相手のトリガーゾーンを${count}枚${location === 'deck' ? 'デッキ' : '手札'}に戻す`
    );
    for (const card of EffectHelper.random(owner.opponent.trigger, count))
      Effect.bounce(stack, self, card, location);
  },
};
