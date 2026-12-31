import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-174 洗練された演武
export const effects: CardEffects = {
  // ■洗練された演武
  // あなたのユニットがアタックした時、対戦相手のユニットを1体選ぶ。それに【強制防御】を与える。そうした場合、対戦相手の全てのユニットの行動権を回復する。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isUnitSelectable(stack.core, 'opponents', owner);
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '洗練された演武', '【強制防御】を付与\n相手全体の行動権を回復');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【強制防御】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '強制防御');
    for (const unit of owner.opponent.field) Effect.activate(stack, self, unit, true);
  },
};
