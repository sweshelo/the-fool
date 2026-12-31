import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-125 人類再生計画
export const effects: CardEffects = {
  // ■人類再生計画
  // あなたのターン開始時、あなたのライフが3以下の場合、全てのユニットを破壊する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.life.current <= 3 &&
      stack.core.players.some(player => player.field.length > 0)
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, '人類再生計画', '全てのユニットを破壊');
    stack.core.players
      .flatMap(player => player.field)
      .forEach(unit => Effect.break(stack, self, unit));
  },
};
