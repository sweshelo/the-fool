import { Evolve, Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■混沌の翼
  // ［▲3］あなたのユニットがフィールドに出た時、あなたの紫ゲージが3以上で、紫属性以外のユニットがあなたのフィールドにいる場合、あなたは進化ユニットカードを1枚引く。引いたカードのコストを-1する。
  checkDrive: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner.id === owner.id &&
      (owner.purple ?? 0) >= 3 &&
      owner.field.some(unit => unit.catalog.color !== Color.PURPLE) &&
      owner.deck.some(card => card instanceof Evolve)
    );
  },

  onDrive: async (stack: StackWithCard): Promise<void> => {
    await System.show(stack, '混沌の翼', '進化ユニットカードを1枚引く\nコスト-1');
    const card = EffectTemplate.reinforcements(stack, stack.processing.owner, {
      type: ['advanced_unit'],
    });
    if (card) Effect.modifyCost(card, -1);
  },
};
