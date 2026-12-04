import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■ヘウレーカ
  // あなたのユニットがフィールドに出た時、あなたの紫ゲージを3にする。あなたはカードを1枚引く。
  checkDrive: (stack: StackWithCard): boolean =>
    stack.target instanceof Unit && stack.target.owner.id === stack.processing.owner.id,

  onDrive: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ヘウレーカ', '紫ゲージを3にする\nカードを1枚引く');
    await Effect.modifyPurple(stack, self, owner, 3 - (owner.purple ?? 0));
    EffectTemplate.draw(owner, stack.core);
  },
};
