import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-059 表裏の泉
export const effects: CardEffects = {
  // ■表裏の泉
  // あなたのユニットがフィールドに出た時、あなたのユニットと対戦相手のユニットをそれぞれ1体ずつ選ぶ。それらの行動権を消費し、【呪縛】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '表裏の泉', '味方と敵1体ずつの行動権を消費\n【呪縛】を与える');
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '行動権を消費する味方ユニットを選択してください'
    );
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '行動権を消費する敵ユニットを選択してください'
    );
    for (const unit of [own, opponent]) {
      Effect.activate(stack, stack.processing, unit, false);
      Effect.keyword(stack, stack.processing, unit, '呪縛');
    }
  },
};
