import type { CardEffects, StackWithCard } from '../schema/types';
import { type Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-058 仮面の取り替えっこ
// ■仮面の取り替えっこ
// あなたのユニットがフィールドに出た時、あなたの手札を1枚選んでデッキに戻す。そうした場合、あなたのデッキから戻したカードと同じコストで別名のカードを1枚選んで手札に加える。
function replacements(card: Card) {
  return card.owner.deck.filter(
    other => other.catalog.cost === card.catalog.cost && other.catalog.name !== card.catalog.name
  );
}
export const effects: CardEffects = {
  checkDrive: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.owner === owner &&
      owner.hand.some(card => card.catalog.type !== 'joker' && replacements(card).length > 0)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '仮面の取り替えっこ',
      '手札を1枚デッキに戻す\n同じコストで別名のカードを1枚手札に加える'
    );
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand.filter(card => card.catalog.type !== 'joker' && replacements(card).length > 0),
      'デッキに戻すカードを選んでください。'
    );
    Effect.move(stack, self, card, 'deck');
    if (!owner.deck.includes(card)) return;
    const cards = replacements(card);
    if (!cards.length) return;
    const [replacement] = await EffectHelper.selectCard(
      stack,
      owner,
      cards,
      '手札に加えるカードを選んでください。'
    );
    Effect.move(stack, self, replacement, 'hand');
    EffectHelper.shuffleDeck(owner);
  },
};
