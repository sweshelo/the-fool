import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';

// AI-029 氷の衣装合わせ
// ■氷の衣装合わせ
// あなたのユニットが戦闘した時、戦闘中のユニットを1体選ぶ。それにターン終了時まで【氷結】を与える。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return (
      !!EffectHelper.battleUnits(stack) &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => unit === stack.source || unit === stack.target,
        stack.processing.owner
      )
    );
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '氷の衣装合わせ', 'ターン終了時まで【氷結】を付与');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit === stack.source || unit === stack.target,
      '【氷結】を与えるユニットを選んでください。'
    );
    Effect.keyword(stack, self, unit, '氷結', { event: 'turnEnd', count: 1 });
  },
};
