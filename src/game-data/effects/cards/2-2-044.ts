import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-044 充電期間
export const effects: CardEffects = {
  // ■充電期間
  // 対戦相手のターン開始時、全てのユニットの行動権を消費する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.core.players.flatMap(player => player.field).some(unit => unit.active),
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, '充電期間', '全ユニットの行動権を消費');
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.activate(stack, stack.processing, unit, false);
  },
};
