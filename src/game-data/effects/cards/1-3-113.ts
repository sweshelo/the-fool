import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-113 アイアンメイデン
export const effects: CardEffects = {
  // ■呪いの拷問具
  // あなたのユニットが戦闘によって破壊された時、対戦相手のCPが0だった場合、対戦相手のユニットを1体選ぶ。それを破壊する。
  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.option?.type !== 'break' ||
      stack.option.cause !== 'battle' ||
      !(stack.target instanceof Unit) ||
      stack.target.owner !== owner ||
      owner.opponent.cp.current !== 0
    )
      return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '呪いの拷問具', '敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
