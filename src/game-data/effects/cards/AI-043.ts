import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-043 針売りのツユ
// ■曰くつきの縫い針
// このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに【呪傷】を与え、3000ダメージを与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '曰くつきの縫い針', '【呪傷】を付与\n3000ダメージ');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【呪傷】を与えるユニットを選んでください。'
    );
    Effect.keyword(stack, self, unit, '呪傷');
    Effect.damage(stack, self, unit, 3000);
  },
};
