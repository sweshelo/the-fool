import { System } from '../../engine/system';
import { Effect } from '../../engine/effect';
import type { CardEffects, StackWithCard } from '../../schema/types';

export const effects: CardEffects = {
  canUseJoker: (player, _core) => {
    const opponent = player.opponent;
    return opponent.field.length > 0;
  },

  onJokerSelf: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    const opponent = owner.opponent;

    if (opponent.field.length === 0) return;

    await System.show(stack, 'インペリアルクルセイド', '敵全体のユニットを破壊する');

    // 対戦相手の全てのユニットを破壊する
    [...opponent.field].forEach(unit => {
      Effect.break(stack, stack.processing, unit);
    });
  },
};
