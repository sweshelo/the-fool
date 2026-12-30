import type { Card } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { System } from '../engine/system';

export const effects: CardEffects = {
  // あなたのターン開始時
  checkTurnStart: (stack: StackWithCard<Card>): boolean => {
    const owner = stack.processing.owner;
    // あなたのフィールドのユニットが選択できる場合に発動可能
    return (
      stack.source.id === stack.processing.owner.id &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },

  onTurnStart: async (stack: StackWithCard<Card>): Promise<void> => {
    const owner = stack.processing.owner;

    await System.show(stack, 'チョークスリーパー', '選んだ以外の全ユニットの行動権を消費');

    // あなたのユニットを1体選ぶ
    const [keepUnit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '行動権を残すユニットを選択してください'
    );

    // それ以外の全てのユニットの行動権を消費
    EffectHelper.exceptSelf(stack.core, keepUnit, unit =>
      Effect.activate(stack, stack.processing, unit, false)
    );
  },
};
