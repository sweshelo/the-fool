import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-055 大好物
export const effects: CardEffects = {
  // ■大好物
  // あなたのユニットがフィールドに出た時、対戦相手の紫ゲージが1以上の場合、対戦相手の紫ゲージを-1する。あなたの紫ゲージを+2する。
  // あなたのターン開始時、インターセプトカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner && (stack.processing.owner.opponent.purple ?? 0) >= 1,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '大好物', '相手の紫ゲージ-1\n紫ゲージ+2');
    await Effect.modifyPurple(stack, stack.processing, owner.opponent, -1);
    await Effect.modifyPurple(stack, stack.processing, owner, 2);
  },

  checkTurnStart: stack => stack.source === stack.processing.owner,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '大好物', 'インターセプトを1枚引く');
    EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] });
  },
};
