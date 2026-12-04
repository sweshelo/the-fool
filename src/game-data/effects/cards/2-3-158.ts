import { Player } from '@/package/core/class/Player';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■黒の旋律
  // あなたの紫ゲージが減少した時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】あなたの紫ゲージを+2する。
  // 【レベル2】あなたの紫ゲージを+3する。
  // 【レベル3】あなたの紫ゲージを+4する。
  checkModifyPurple: (stack: StackWithCard): boolean =>
    stack.option?.type === 'purple' &&
    stack.option.value < 0 &&
    stack.target instanceof Player &&
    stack.target.id === stack.processing.owner.id,

  onModifyPurple: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const value = Math.min(Math.max(self.lv, 1), 3) + 1;
    await System.show(stack, '黒の旋律', `紫ゲージ+${value}`);
    await Effect.modifyPurple(stack, self, self.owner, value);
  },
};
