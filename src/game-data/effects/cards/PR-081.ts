import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-081 ロストボーイパレード
export const effects: CardEffects = {
  // ■ロストボーイパレード
  // あなたのユニットがアタックした時、対戦相手は手札を1枚ランダムで捨てる。
  // あなたのユニットが破壊された時、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.hand.length > 0;
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'ロストボーイパレード', '相手は手札をランダムで1枚捨てる');
    const [card] = EffectHelper.random(owner.opponent.hand);
    if (card) Effect.break(stack, self, card);
  },

  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2,
        owner
      )
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'ロストボーイパレード', '相手のレベル2以上のユニットを破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => !unit.leaving && unit.owner === owner.opponent && unit.lv >= 2,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
