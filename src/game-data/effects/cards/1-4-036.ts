import { Trigger } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-036 アンチ・トリガー
export const effects: CardEffects = {
  // ■アンチ・トリガー
  // 対戦相手のトリガーカードの効果が発動した時、発動したトリガーカードと同じカードを対戦相手のデッキから全て消滅させる。あなたはカードを1枚引く。
  checkTrigger: stack => stack.source === stack.processing.owner.opponent,
  onTrigger: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Trigger)) return;
    await System.show(
      stack,
      'アンチ・トリガー',
      '相手のデッキから同名カードを全て消滅\nカードを1枚引く'
    );
    for (const card of owner.opponent.deck) {
      if (card.catalogId === stack.target.catalogId) Effect.delete(stack, self, card);
    }
    EffectTemplate.draw(owner, stack.core);
  },
};
