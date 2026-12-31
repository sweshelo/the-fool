import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-094 YAMABIKO
export const effects: CardEffects = {
  // ■みんな、仲良く！
  // このユニットが破壊された時、ターン終了時まで対戦相手の全てのユニットに【攻撃禁止】を与える。
  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.opponent.field.length) return;
    await System.show(stack, 'みんな、仲良く！', '敵全体に【攻撃禁止】を与える');
    for (const unit of owner.opponent.field)
      Effect.keyword(stack, self, unit, '攻撃禁止', { event: 'turnEnd', count: 1 });
  },
};
