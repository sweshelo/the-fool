import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-248 燎原の火炎
export const effects: CardEffects = {
  // ■燎原の火炎
  // あなたがプレイヤーアタックを受けた時、あなたのBPが最も高いユニットをランダムで1体破壊する。全ての赤属性以外のユニットに5000ダメージを与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner && stack.processing.owner.field.length > 0,
  onPlayerAttack: async (stack: StackWithCard) => {
    await System.show(
      stack,
      '燎原の火炎',
      'BPが最も高い自ユニットをランダムで破壊\n赤属性以外の全ユニットに5000ダメージ'
    );
    const field = stack.processing.owner.field;
    const max = Math.max(...field.map(unit => unit.currentBP));
    const [target] = EffectHelper.random(field.filter(unit => unit.currentBP === max));
    if (target) Effect.break(stack, stack.processing, target);
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.color !== Color.RED && !unit.leaving)) {
      Effect.damage(stack, stack.processing, unit, 5000);
    }
  },
};
