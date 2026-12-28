import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-053 舞台袖の花束
// ■舞台袖の花束
// あなたのユニットがオーバークロックした時、あなたの捨札にあるそのユニットと同名のカードを2枚まで手札に加える。
export const effects: CardEffects = {
  checkOverclock: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    return (
      target instanceof Unit &&
      target.owner === owner &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(card => card.catalog.name === target.catalog.name)
    );
  },
  onOverclock: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(stack, '舞台袖の花束', '捨札から同名カードを2枚まで回収');
    const cards = owner.trash.filter(card => card.catalog.name === target.catalog.name).slice(0, 2);
    const count =
      cards.length === 2 && owner.hand.length + 2 <= stack.core.room.rule.player.max.hand
        ? await EffectHelper.choice(stack, owner, '手札に加える枚数を選んでください。', [
            { id: 'two', description: '2枚' },
            { id: 'one', description: '1枚' },
          ])
        : 'one';
    for (const card of cards.slice(0, count === 'two' ? 2 : 1))
      Effect.move(stack, self, card, 'hand');
  },
};
