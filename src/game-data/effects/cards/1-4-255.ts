import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-255 ミスディレクション
export const effects: CardEffects = {
  // ■ミスディレクション
  // あなたのターン開始時、あなたのユニットと対戦相手ユニットをそれぞれ1体ずつ選ぶ。それらをお互いのプレイヤーの手札に戻す。（手札が上限を超える場合、捨札に送られる。）
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ミスディレクション', '味方と敵1体ずつを手札に戻す');
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '手札に戻す味方ユニットを選択してください'
    );
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '手札に戻す敵ユニットを選択してください'
    );
    Effect.bounce(stack, stack.processing, own, 'hand');
    Effect.bounce(stack, stack.processing, opponent, 'hand');
  },
};
