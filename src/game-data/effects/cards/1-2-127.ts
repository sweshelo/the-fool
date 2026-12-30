import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-127 整理整頓
export const effects: CardEffects = {
  // ■整理整頓
  // あなたのターン終了時、全てのユニットのレベルを1にする。
  checkTurnEnd: stack =>
    stack.source.id === stack.processing.owner.id &&
    stack.core.players.some(player => player.field.some(unit => unit.lv > 1)),
  onTurnEnd: async (stack: StackWithCard) => {
    await System.show(stack, '整理整頓', '全ユニットのレベルを1にする');
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      Effect.clock(stack, stack.processing, unit, 1 - unit.lv);
    }
  },
};
