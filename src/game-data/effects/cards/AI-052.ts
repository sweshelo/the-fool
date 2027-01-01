import type { CardEffects, StackWithCard } from '../schema/types';
import { System, EffectTemplate } from '..';

// AI-052 おひとり様一回限り
// ■おひとり様一回限り
// あなたのターン終了時、あなたの手札が1枚以下の場合、あなたはカードを2枚引く。
export const effects: CardEffects = {
  checkTurnEnd: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return stack.source === owner && owner.hand.length <= 1;
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'おひとり様一回限り', 'カードを2枚引く');
    EffectTemplate.draw(owner, stack.core);
    EffectTemplate.draw(owner, stack.core);
  },
};
