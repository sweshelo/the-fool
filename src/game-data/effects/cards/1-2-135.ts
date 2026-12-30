import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-135 トリックスター
export const effects: CardEffects = {
  // ■トリックスター
  // あなたのターン終了時、対戦相手の全てのユニットをオーバークロックさせる。
  // 対戦相手のターン終了時、全てのレベル3以上のユニットを破壊する。
  checkTurnEnd: stack =>
    stack.source === stack.processing.owner
      ? stack.processing.owner.opponent.field.some(unit => unit.lv < 3)
      : stack.core.players.flatMap(player => player.field).some(unit => unit.lv >= 3),
  onTurnEnd: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (stack.source === owner) {
      await System.show(stack, 'トリックスター', '敵全体をオーバークロック');
      for (const unit of owner.opponent.field)
        Effect.clock(stack, stack.processing, unit, 3 - unit.lv);
    } else {
      await System.show(stack, 'トリックスター', 'レベル3以上の全ユニットを破壊');
      for (const unit of stack.core.players
        .flatMap(player => player.field)
        .filter(unit => unit.lv >= 3))
        Effect.break(stack, stack.processing, unit);
    }
  },
};
