import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-070 データブレイク
export const effects: CardEffects = {
  // ■データブレイク
  // あなたがプレイヤーアタックを受けた時、全てのレベル2以上のユニットの基本BPを1／2にする。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    stack.core.players.flatMap(player => player.field).some(unit => unit.lv >= 2),
  onPlayerAttack: async (stack: StackWithCard) => {
    await System.show(stack, 'データブレイク', 'レベル2以上の全ユニットの基本BPを1/2に');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.lv >= 2)) {
      Effect.modifyBP(stack, stack.processing, unit, -unit.bp / 2, { isBaseBP: true });
    }
  },
};
