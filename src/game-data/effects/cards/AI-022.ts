import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, System, EffectTemplate } from '..';

// AI-022 奈落の黒子
// ■舞台の下へ
// このユニットが破壊された時、あなたのデッキの上から3枚を捨札に送る。送ったカードの中に【不死】ユニットのカードがある場合、あなたはカードを1枚引く。
export const effects: CardEffects = {
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const cards = owner.deck.slice(0, 3);
    if (!cards.length) return;
    await System.show(stack, '舞台の下へ', 'デッキ上から3枚を捨札へ。不死があれば1枚引く');
    cards.forEach(card => Effect.move(stack, self, card, 'trash'));
    if (cards.some(card => card instanceof Unit && card.catalog.species?.includes('不死')))
      EffectTemplate.draw(owner, stack.core);
  },
};
