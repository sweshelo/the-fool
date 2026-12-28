import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate } from '..';

// AI-022 奈落の黒子
// ■舞台の下へ
// このユニットが破壊された時、あなたのデッキの上から3枚を捨札に送る。送ったカードの中に【不死】ユニットのカードがある場合、あなたはカードを1枚引く。
export const effects: CardEffects = {
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const cards = owner.deck.slice(0, 3);
    if (!cards.length) return;
    await EffectHelper.combine(stack, [
      {
        title: '舞台の下へ',
        description: 'デッキの上から3枚を捨札に送る',
        effect: () => cards.forEach(card => Effect.move(stack, self, card, 'trash')),
      },
      {
        title: '舞台の下へ',
        description: 'カードを1枚引く',
        condition: cards.some(
          card => card instanceof Unit && card.catalog.species?.includes('不死')
        ),
        effect: () => EffectTemplate.draw(owner, stack.core),
      },
    ]);
  },
};
