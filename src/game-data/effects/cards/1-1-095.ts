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
    const self = stack.processing;
    await System.show(stack, 'レイニーフレイム', '全てのユニットに2000ダメージ');
    stack.core.players
      .flatMap(player => player.field)
      .filter(unit => !unit.leaving)
      .forEach(unit => Effect.damage(stack, self, unit, 2000));
  },
};
