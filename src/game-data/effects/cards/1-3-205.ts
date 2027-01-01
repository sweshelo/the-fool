import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-205 流浪の剣士サツキ
export const effects: CardEffects = {
  // ■神魔封剣
  // このユニットがフィールドに出た時、あなたの【侍】ユニットを1体選ぶ。それに【消滅効果耐性】（対戦相手の効果によって消滅しない）を与え、あなたのフィールドに【侍】ユニットが3体以上いる場合、このユニットに【スピードムーブ】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const samurai = self.owner.field.filter(
      unit => !unit.leaving && unit.catalog.species?.includes('侍')
    );
    const filter = (unit: Unit) => samurai.includes(unit);

    await EffectHelper.combine(stack, [
      {
        title: '神魔封剣',
        description: '【侍】に【消滅効果耐性】を付与',
        condition: EffectHelper.isUnitSelectable(stack.core, filter, self.owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            self.owner,
            filter,
            '【消滅効果耐性】を与える【侍】を選択してください'
          );
          Effect.keyword(stack, self, target, '消滅効果耐性');
        },
      },
      {
        title: '神魔封剣',
        description: '自身に【スピードムーブ】を付与',
        condition: samurai.length >= 3,
        effect: () => Effect.speedMove(stack, self),
      },
    ]);
  },
};
