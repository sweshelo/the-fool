import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-066 スケアクロウ
export const effects: CardEffects = {
  // ■スケアクロウ
  // あなたのターン開始時、全てのユニットの行動権を消費する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.some(player => player.field.some(unit => unit.active)),
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, 'スケアクロウ', '全てのユニットの行動権を消費');
    stack.core.players
      .flatMap(player => player.field)
      .forEach(unit => Effect.activate(stack, self, unit, false));
  },
};
