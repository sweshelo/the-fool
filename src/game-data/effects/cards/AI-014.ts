import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-014 暁の舞姫パオラ
// ■起動・片足のワルツ
// このユニットの行動権を消費する。そうした場合、対戦相手の行動権のあるコスト3以下のユニットを1体選ぶ。それの行動権を消費する。
export const effects: CardEffects = {
  isBootable: (core, self) =>
    self.active &&
    EffectHelper.isUnitSelectable(
      core,
      unit => unit.owner !== self.owner && unit.active && unit.catalog.cost <= 3,
      self.owner
    ),
  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;

    await EffectHelper.combine(stack, [
      {
        title: '起動・片足のワルツ',
        description: '自身の行動権を消費',
        effect: () => Effect.activate(stack, self, self, false),
      },
      {
        title: '起動・片足のワルツ',
        description: '敵ユニットの行動権を消費',
        effect: async () => {
          if (self.active) return;
          const [unit] = await EffectHelper.pickUnit(
            stack,
            owner,
            unit => unit.owner === opponent && unit.active && unit.catalog.cost <= 3,
            '行動権を消費するユニットを選んでください。'
          );
          Effect.activate(stack, self, unit, false);
        },
      },
    ]);
  },
};
