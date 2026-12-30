import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-218 アクアランサー
export const effects: CardEffects = {
  // ■静寂の槍衾
  // このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それにターン終了時まで【沈黙】を与える。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '静寂の槍衾', '敵1体に【沈黙】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【沈黙】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '沈黙', { event: 'turnEnd', count: 1 });
  },
};
