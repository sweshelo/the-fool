import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-107 スパルタソルジャー
export const effects: CardEffects = {
  // ■渾身激賞歌
  // このユニットがフィールドに出た時、ユニットを1体選ぶ。それのレベルを1にする。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.lv > 1;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '渾身激賞歌', 'レベルを1にする');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを1にするユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1 - target.lv);
  },
};
