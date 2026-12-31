import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-268 獣王の威光
export const effects: CardEffects = {
  // ■獣王の威光
  // あなたのユニットがアタックした時、対戦相手の全てのユニットにターン終了時まで【強制防御】を与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.field.length > 0;
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '獣王の威光', '相手全体に【強制防御】を付与');
    for (const target of owner.opponent.field)
      Effect.keyword(stack, self, target, '強制防御', { event: 'turnEnd', count: 1 });
  },
};
