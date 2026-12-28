import type { CardEffects, StackWithCard } from '../schema/types';
import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
function matches(card: Card, unit: Unit) {
  return (
    card instanceof Unit &&
    card.catalog.name !== unit.catalog.name &&
    card.catalog.species?.some(species => unit.catalog.species?.includes(species))
  );
}
// AI-051 お祭りのしおり
// ■お祭りのしおり
// あなたのユニットがフィールドに出た時、あなたのデッキからそのユニットと同じ種族を持つ別名のユニットカードを1枚ランダムで手札に加える。
export const effects: CardEffects = {
  checkDrive: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    return (
      target instanceof Unit &&
      target.owner === owner &&
      owner.deck.some(card => matches(card, target))
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(stack, 'お祭りのしおり', '同じ種族で別名のユニットカードを1枚引く');
    EffectHelper.random(owner.deck.filter(card => matches(card, target))).forEach(card =>
      Effect.move(stack, self, card, 'hand')
    );
  },
};
