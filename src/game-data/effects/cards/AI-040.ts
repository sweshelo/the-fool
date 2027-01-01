import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-040 巨木の年輪
// ■巨木の年輪
// あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それの基本BPを-［フィールドに出たあなたのユニットの元のコスト×1000］する。
export const effects: CardEffects = {
  checkDrive: (stack: StackWithCard) => {
    const owner = stack.processing.owner,
      unit = stack.target;
    return (
      unit instanceof Unit &&
      unit.owner === owner &&
      unit.catalog.cost > 0 &&
      EffectHelper.presence(stack, unit) === 'present' &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing,
      owner = self.owner,
      unit = stack.target;
    if (
      !(unit instanceof Unit) ||
      unit.owner !== owner ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;
    const value = unit.catalog.cost * 1000;
    await System.show(stack, '巨木の年輪', '敵ユニットの基本BP-' + value);
    const [enemy] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選んでください。'
    );
    Effect.modifyBP(stack, self, enemy, -value, { isBaseBP: true });
  },
};
