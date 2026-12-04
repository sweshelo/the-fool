import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■銀世界
  // 対戦相手のターン開始時、全てのユニットを破壊する。
  checkTurnStart: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      stack.core.players.some(player => player.field.length > 0)
    );
  },

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    await System.show(stack, '銀世界', '全てのユニットを破壊');
    stack.core.players
      .flatMap(player => [...player.field])
      .forEach(unit => Effect.break(stack, stack.processing, unit));
  },
};
