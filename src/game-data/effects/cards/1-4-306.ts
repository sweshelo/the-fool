import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-306 ゴールドメイデン
export const effects: CardEffects = {
  // ■刻の再動
  // このユニットがフィールドに出た時、あなたの【不死】ユニットを1体選ぶ。それのレベルを+1する。
  // ■嘆きの棺
  // このユニットが破壊された時、あなたの全てのユニットのレベルを1にする。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) =>
      !unit.leaving &&
      unit.owner === owner &&
      unit.lv < 3 &&
      !!unit.catalog.species?.includes('不死');
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '刻の再動', '味方の【不死】ユニットのレベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const targets = owner.field.filter(unit => !unit.leaving && unit.lv > 1);
    if (!targets.length) return;
    await System.show(stack, '嘆きの棺', '味方全体のレベルを1にする');
    for (const unit of targets) Effect.clock(stack, self, unit, 1 - unit.lv);
  },
};
