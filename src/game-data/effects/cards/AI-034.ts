import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-034 森番の大入道
// ■肩ぐるま
// このユニットがフィールドに出た時、あなたのコスト2以下のユニットを1体選ぶ。それの基本BPを+3000し、【貫通】を与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner && unit.catalog.cost <= 2;
    if (!selectable(stack, filter)) return;
    await System.show(stack, '肩ぐるま', '基本BP+3000と【貫通】');
    const [unit] = await EffectHelper.pickUnit(stack, owner, filter, '強化するユニット');
    Effect.modifyBP(stack, self, unit, 3000, { isBaseBP: true });
    Effect.keyword(stack, self, unit, '貫通');
  },
};
