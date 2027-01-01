import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-053 氷纏いし大地の巨人
export const effects: CardEffects = {
  // ■氷纏いし大地の巨人
  // あなたのユニットがフィールドに出た時、あなたのフィールドに青属性ユニットがいる場合、対戦相手は手札を1枚ランダムで捨てる。あなたはカードを1枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.field.some(unit => unit.catalog.color === Color.BLUE);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(
      stack,
      '氷纏いし大地の巨人',
      '相手は手札をランダムで1枚捨てる\nカードを1枚引く'
    );
    const [card] = EffectHelper.random(owner.opponent.hand);
    if (card) Effect.break(stack, self, card);
    EffectTemplate.draw(owner, stack.core);
  },
};
