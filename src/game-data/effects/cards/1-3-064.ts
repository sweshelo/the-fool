import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-064 インターセプトカウンター
export const effects: CardEffects = {
  // ■インターセプトカウンター
  // 対戦相手のインターセプトカードの効果が発動した時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkIntercept: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2,
        owner
      )
    );
  },
  onIntercept: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'インターセプトカウンター', '相手のレベル2以上のユニットを破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
