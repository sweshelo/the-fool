import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-228 ピヨベビー
export const effects: CardEffects = {
  // ■雛鳥のさえずり
  // このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに【攻撃禁止】（アタックすることができない）を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, '雛鳥のさえずり', '【攻撃禁止】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【攻撃禁止】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, stack.processing, target, '攻撃禁止');
  },
};
