import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■聖浄の慈悲
  // このユニットがフィールドに出た時、コスト2以下のユニットを1体選ぶ。それを手札に戻す。
  onDriveSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.catalog.cost <= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, '聖浄の慈悲', '手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
  },

  // ■紫月と愛の救済
  // ［▲3］このユニットが破壊された時、あなたの紫ゲージが3以上ある場合、対戦相手のユニットを1体選ぶ。それを手札に戻す。
  onBreakSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      (owner.purple ?? 0) < 3 ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner, 1, { excludeLeaving: false })
    )
      return;

    await System.show(stack, '紫月と愛の救済', '手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '手札に戻すユニットを選択してください',
      1,
      { excludeLeaving: false }
    );
    Effect.bounce(stack, self, target, 'hand');
  },
};
