import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-042 聖宮の大鏡
export const effects: CardEffects = {
  // ■聖宮の大鏡
  // 対戦相手のターン開始時、あなたのユニットを1体選ぶ。それの行動権を回復する。そうした場合、対戦相手のユニットを1体選ぶ。それの行動権を消費する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner) &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '聖宮の大鏡', '味方1体の行動権を回復\n敵1体の行動権を消費');
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, own, true);
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, opponent, false);
  },
};
