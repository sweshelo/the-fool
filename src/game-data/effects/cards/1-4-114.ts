import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-114 ヘイムダル
export const effects: CardEffects = {
  // ■虚無への狂想曲
  // あなたのユニットがフィールドに出た時、対戦相手のBP8000以上のユニットを1体選ぶ。それを破壊する。
  // ■角笛の音色
  // このユニットが破壊された時、対戦相手のユニットを1体選ぶ。それのレベルを+1する。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    const filter = (unit: Unit) =>
      !unit.leaving && unit.owner === owner.opponent && unit.currentBP >= 8000;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '虚無への狂想曲', 'BP8000以上の敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent && unit.lv < 3;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '角笛の音色', '敵1体のレベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },
};
