import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const count = owner.field.filter(card => card.catalog.species?.includes('魔導士')).length;
    if (!count || !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, 'バーニングウィザード', '[フィールドの【魔導士】×1000]ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, count * 1000);
  },
  async onBreakSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const count = owner.trash.filter(card => card.catalog.species?.includes('魔導士')).length;
    if (!count || !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '受け継ぎし禁術', '[捨札の【魔導士】×2000]ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, count * 2000);
  },
};
