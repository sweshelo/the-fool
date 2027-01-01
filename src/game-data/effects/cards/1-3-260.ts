import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-260 蘇る黒き翼
export const effects: CardEffects = {
  // ■蘇る黒き翼
  // あなたのユニットがフィールドに出た時、あなたの捨札にあるカードを全てデッキに戻す。あなたはインターセプトカードを1枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.trash.length > 0;
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '蘇る黒き翼', '捨札を全てデッキに戻す\nインターセプトカードを1枚引く');
    for (const card of owner.trash) Effect.move(stack, self, card, 'deck');
    EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] });
  },
};
