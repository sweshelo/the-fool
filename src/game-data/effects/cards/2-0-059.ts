import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-059 冥土のかぞえ唄
export const effects: CardEffects = {
  // ■冥土のかぞえ唄
  // あなたのユニットがフィールドに出た時、あなたの捨札に青属性のカードが10枚以上ある場合、あなたの捨札を全てデッキに戻す。あなたはカードを3枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.trash.filter(card => card.catalog.color === Color.BLUE).length >= 10
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '冥土のかぞえ唄', '捨札を全てデッキに戻す\nカードを3枚引く');
    for (const card of owner.trash) Effect.move(stack, self, card, 'deck');
    EffectHelper.repeat(3, () => EffectTemplate.draw(owner, stack.core));
  },
};
