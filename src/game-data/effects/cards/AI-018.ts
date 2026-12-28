import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-018 遅刻厳禁
// ■遅刻厳禁
// あなたのユニットがフィールドに出た時、デッキからコスト[あなたのCP×1]のユニットカードをランダムで1枚手札に加える。
export const effects: CardEffects = {
  checkDrive: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return (
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      stack.target.owner === owner &&
      owner.deck.some(card => card instanceof Unit && card.catalog.cost === owner.cp.current)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '遅刻厳禁', '残りCPと同じコストのユニットカードを1枚引く');
    EffectHelper.random(
      owner.deck.filter(card => card instanceof Unit && card.catalog.cost === owner.cp.current)
    ).forEach(card => Effect.move(stack, self, card, 'hand'));
  },
};
