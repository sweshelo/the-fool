import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-084 セラフウィング
export const effects: CardEffects = {
  // ■セラフウィング
  // あなたがプレイヤーアタックを受けた時、全てのレベル2以上のユニットをお互いのプレイヤーの手札に戻す。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    stack.core.players.flatMap(player => player.field).some(unit => unit.lv >= 2),
  onPlayerAttack: async (stack: StackWithCard) => {
    await System.show(stack, 'セラフウィング', 'レベル2以上の全ユニットを手札に戻す');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.lv >= 2))
      Effect.bounce(stack, stack.processing, unit, 'hand');
  },
};
