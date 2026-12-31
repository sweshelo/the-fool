import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-073 絶対零度
export const effects: CardEffects = {
  // ■絶対零度
  // あなたのユニットがフィールドに出た時、全てのレベル2以上のユニットを破壊する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.flatMap(player => player.field).some(unit => unit.lv >= 2),
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '絶対零度', 'レベル2以上の全ユニットを破壊');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.lv >= 2))
      Effect.break(stack, stack.processing, unit);
  },
};
