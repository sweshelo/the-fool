import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-011 鐘つきピヨコ
// ■朝ですよ！
// このユニットがフィールドに出た時、あなたの進化ユニット以外のコスト2以下の行動済ユニットを1体選ぶ。それの行動権を回復する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      unit.owner === owner &&
      !unit.active &&
      unit.catalog.type !== 'advanced_unit' &&
      unit.catalog.cost <= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '朝ですよ！', '非進化・コスト2以下のユニットの行動権を回復');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '行動権を回復するユニットを選んでください。'
    );
    Effect.activate(stack, self, unit, true);
  },
};
