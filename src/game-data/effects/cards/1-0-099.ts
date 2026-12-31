import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-099 ハウリング
export const effects: CardEffects = {
  // ■ハウリング
  // あなたのユニットがフィールドに出た時、あなたはカードを2枚引く。
  checkDrive: stack => stack.source === stack.processing.owner,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ハウリング', 'カードを2枚引く');
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
