import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';
import { selectable, battlePair } from '../engine/festival';

// AI-029 氷の衣装合わせ
// ■氷の衣装合わせ
// あなたのユニットが戦闘した時、戦闘中のユニットを1体選ぶ。それにターン終了時まで【氷結】を与える。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return (
      !!battlePair(stack) &&
      selectable(stack, unit => unit === stack.source || unit === stack.target)
    );
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '氷の衣装合わせ', 'ターン終了時まで【氷結】');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit === stack.source || unit === stack.target,
      '氷結を与えるユニット'
    );
    Effect.keyword(stack, self, unit, '氷結', { event: 'turnEnd', count: 1 });
  },
};
