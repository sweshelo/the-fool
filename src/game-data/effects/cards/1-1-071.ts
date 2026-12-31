import { type Unit } from '@/package/core/class/card';
import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-071 リトルドラコ
export const effects: CardEffects = {
  // ■援軍／ドラゴン
  // このユニットがフィールドに出た時、【ドラゴン】ユニットのカードを1枚ランダムで手札に加える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    await System.show(stack, '援軍／ドラゴン', '【ドラゴン】ユニットを1枚引く');
    EffectTemplate.reinforcements(stack, owner, { species: 'ドラゴン' });
  },
};
