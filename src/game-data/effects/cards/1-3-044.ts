import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-044 転換装置
export const effects: CardEffects = {
  // ■転換装置
  // 対戦相手のターン開始時、対戦相手のコスト3以下のユニットを1体選ぶ。それを破壊する。対戦相手のCPを+2する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit =>
        unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.catalog.cost <= 3,
      stack.processing.owner
    ),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '転換装置', 'コスト3以下の敵1体を破壊\n相手のCP+2');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 3,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, stack.processing, target);
    Effect.modifyCP(stack, stack.processing, owner.opponent, 2);
  },
};
