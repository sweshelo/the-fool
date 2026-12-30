import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-071 エクスプロージョン
export const effects: CardEffects = {
  // ■エクスプロージョン
  // あなたのユニットがフィールドに出た時、あなたのユニットと対戦相手のユニットをそれぞれ1体ずつ選ぶ。それらに10000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'エクスプロージョン', '味方と敵1体ずつに10000ダメージ');
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '10000ダメージを与える味方ユニットを選択してください'
    );
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '10000ダメージを与える敵ユニットを選択してください'
    );
    Effect.damage(stack, stack.processing, own, 10000);
    Effect.damage(stack, stack.processing, opponent, 10000);
  },
};
