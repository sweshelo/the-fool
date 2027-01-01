import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-095 レイニーフレイム
export const effects: CardEffects = {
  // ■レイニーフレイム
  // あなたのユニットがフィールドに出た時、全てのユニットに2000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.some(player => player.field.length > 0),
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, 'レイニーフレイム', '全ユニットに2000ダメージ');
    stack.core.players
      .flatMap(player => player.field)

      .forEach(unit => Effect.damage(stack, stack.processing, unit, 2000));
  },
};
