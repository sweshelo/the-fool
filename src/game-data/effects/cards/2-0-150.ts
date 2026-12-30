import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-150 輝ける明星
export const effects: CardEffects = {
  // ■輝ける明星
  // あなたのユニットがフィールドに出た時、あなたのライフが3以下の場合、あなたの紫ゲージを+4する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.life.current <= 3,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '輝ける明星', '紫ゲージ+4');
    await Effect.modifyPurple(stack, stack.processing, owner, 4);
  },
};
