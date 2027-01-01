import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-052 ダストデビル
export const effects: CardEffects = {
  // ■ダストデビル
  // 対戦相手のユニットがフィールドに出た時、全てのコスト2以下のユニットの基本BPを-3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.core.players.flatMap(player => player.field).some(unit => unit.catalog.cost <= 2),
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, 'ダストデビル', 'コスト2以下の全ユニットの基本BP-3000');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.cost <= 2)) {
      Effect.modifyBP(stack, stack.processing, unit, -3000, { isBaseBP: true });
    }
  },
};
