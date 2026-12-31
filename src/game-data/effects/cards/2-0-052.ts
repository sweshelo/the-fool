import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-052 ハードグラビティ
export const effects: CardEffects = {
  // ■ハードグラビティ
  // あなたのユニットがフィールドに出た時、全てのレベル2以上のユニットに5000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.flatMap(player => player.field).some(unit => unit.lv >= 2),
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, 'ハードグラビティ', 'レベル2以上の全ユニットに5000ダメージ');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.lv >= 2))
      Effect.damage(stack, stack.processing, unit, 5000);
  },
};
