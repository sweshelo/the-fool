import { type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-014 アワだっくん
export const effects: CardEffects = {
  // ■リブート
  // このユニットがフィールドに出た時、あなたの黄属性ユニットを1体選ぶ。それの行動権を回復する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      unit.owner === owner && !unit.leaving && unit.catalog.color === Color.YELLOW;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'リブート', '黄属性ユニットの行動権を回復');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, self, target, true);
  },
};
