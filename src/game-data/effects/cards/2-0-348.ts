import { Card } from '@/package/core/class/card';
import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■略奪の旗印
  // あなたの効果によって対戦相手のトリガーゾーンにあるカードを破壊した時、あなたはカードを2枚引く。
  checkLost: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source instanceof Card &&
      stack.source.owner.id === owner.id &&
      stack.target instanceof Card &&
      stack.target.owner.id === owner.opponent.id &&
      stack.source.id !== stack.target.id
    );
  },

  onLost: async (stack: StackWithCard): Promise<void> => {
    const owner = stack.processing.owner;
    await System.show(stack, '略奪の旗印', 'カードを2枚引く');
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
