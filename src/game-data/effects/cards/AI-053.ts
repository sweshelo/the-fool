import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';

// AI-053 舞台袖の花束
// ■舞台袖の花束
// あなたのコスト2以上のユニットがオーバークロックした時、そのユニットがフィールドにいる場合、あなたの捨札にあるそのユニットと同名のカードを2枚まで手札に加える。
export const effects: CardEffects = {
  checkOverclock: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    return (
      target instanceof Unit &&
      target.owner === owner &&
      owner.field.includes(target) &&
      !target.leaving &&
      target.catalog.cost >= 2 &&
      owner.trash.some(card => card.catalog.name === target.catalog.name)
    );
  },
  onOverclock: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    if (!(target instanceof Unit) || !owner.field.includes(target) || target.leaving) return;
    await System.show(stack, '舞台袖の花束', '捨札から同名カードを2枚まで回収');
    const cards = owner.trash.filter(card => card.catalog.name === target.catalog.name).slice(0, 2);
    cards.forEach(card => Effect.move(stack, self, card, 'hand'));
  },
};
