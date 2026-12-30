import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-228 ムーンブレード
export const effects: CardEffects = {
  // ■ムーンブレード
  // あなたのターン開始時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit => unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.lv >= 2,
      stack.processing.owner
    ),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ムーンブレード', 'レベル2以上の敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.lv >= 2,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },
};
