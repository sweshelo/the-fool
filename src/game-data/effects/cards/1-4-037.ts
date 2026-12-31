import { Intercept } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-037 アンチ・インターセプト
export const effects: CardEffects = {
  // ■アンチ・インターセプト
  // 対戦相手のインターセプトカードの効果が発動した時、発動したインターセプトカードと同じカードを対戦相手のデッキから全て消滅させる。あなたはカードを1枚引く。
  checkIntercept: stack => stack.source === stack.processing.owner.opponent,
  onIntercept: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Intercept)) return;
    await System.show(
      stack,
      'アンチ・インターセプト',
      '相手のデッキから同名カードを全て消滅\nカードを1枚引く'
    );
    for (const card of owner.opponent.deck) {
      if (card.catalogId === stack.target.catalogId) Effect.delete(stack, self, card);
    }
    EffectTemplate.draw(owner, stack.core);
  },
};
