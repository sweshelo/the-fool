import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-253 天使のいざない
export const effects: CardEffects = {
  // ■天使のいざない
  // あなたのユニットがアタックした時、あなたの行動済ユニットを1体選ぶ。それの行動権を回復する。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => unit.owner === owner && !unit.leaving && !unit.active,
        owner
      )
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '天使のいざない', '行動権を回復');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving && !unit.active,
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, stack.processing, target, true);
  },
};
