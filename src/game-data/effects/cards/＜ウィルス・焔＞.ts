import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDrive: async (stack: StackWithCard): Promise<void> => {
    const hasRedCardAtLeast5InTrash =
      stack.processing.owner.opponent.trash.filter(card => card.catalog.color === Color.RED)
        .length >= 5;
    const isOpponentUnitDriven = stack.source.id !== stack.processing.owner.id;

    if (
      isOpponentUnitDriven &&
      hasRedCardAtLeast5InTrash &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner.opponent)
    ) {
      await System.show(stack, '＜ウィルス・焔＞', '1000ダメージ');
      const [target] = await EffectHelper.pickUnit(
        stack,
        stack.processing.owner.opponent,
        'opponents',
        'ダメージを与えるユニットを選択してください'
      );
      if (target) {
        Effect.damage(stack, stack.processing, target, 1000, 'effect');
      }
    }
  },
};
