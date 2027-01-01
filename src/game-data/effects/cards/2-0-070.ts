import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-070 いにしえの錬金術
export const effects: CardEffects = {
  // ■いにしえの錬金術
  // あなたのターン開始時、対戦相手のフィールドにいるユニット数があなたのフィールドにいるユニット数より多い場合、あなたはカードを1枚引く。あなたの紫ゲージを+2する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.field.length > stack.processing.owner.field.length,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'いにしえの錬金術', 'カードを1枚引く\n紫ゲージ+2');
    EffectTemplate.draw(owner, stack.core);
    await Effect.modifyPurple(stack, stack.processing, owner, 2);
  },
};
