import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-059 トリガーカウンター
export const effects: CardEffects = {
  // ■トリガーカウンター
  // 対戦相手のトリガーカードの効果が発動した時、対戦相手のユニットを1体選ぶ。それを手札に戻す。
  checkTrigger: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onTrigger: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'トリガーカウンター', '相手ユニットを手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
  },
};
