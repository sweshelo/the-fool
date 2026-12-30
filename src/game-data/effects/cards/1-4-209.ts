import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-209 ターボモスキート
export const effects: CardEffects = {
  // ■ターボドレイン
  // このユニット以外のあなたの【昆虫】ユニットがアタックした時、このユニットの行動権がある場合、対戦相手のユニットを1体選ぶ。それとこのユニットの行動権を消費する。
  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !self.active ||
      !(stack.target instanceof Unit) ||
      stack.target === self ||
      stack.target.owner !== owner ||
      !stack.target.catalog.species?.includes('昆虫')
    )
      return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'ターボドレイン', '敵1体と自身の行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, self, target, false);
    Effect.activate(stack, self, self, false);
  },
};
