import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-138 ロック・フォール
export const effects: CardEffects = {
  // ■ロック・フォール
  // あなたのターン開始時、全てのユニットの基本BPを-3000する。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.some(player => player.field.length > 0),
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, 'ロック・フォール', '全ユニットの基本BP-3000');
    stack.core.players
      .flatMap(player => player.field)
      .forEach(unit => Effect.modifyBP(stack, stack.processing, unit, -3000, { isBaseBP: true }));
  },
};
