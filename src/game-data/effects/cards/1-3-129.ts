import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-129 永劫の魂
export const effects: CardEffects = {
  // ■永劫の魂
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットがフィールドに出た時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit => unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.lv >= 2,
      stack.processing.owner
    ),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '永劫の魂', 'レベル2以上の敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.lv >= 2,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },
};
