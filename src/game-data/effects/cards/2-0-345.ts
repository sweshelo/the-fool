import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-345 レイニーブレイズ
export const effects: CardEffects = {
  // ■レイニーブレイズ
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットがフィールドに出た時、それ以外の全てのユニットに1000ダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players
      .flatMap(player => player.field)
      .some(unit => unit !== stack.target && !unit.leaving),
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, 'レイニーブレイズ', '登場した味方以外の全ユニットに1000ダメージ');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit !== stack.target && !unit.leaving))
      Effect.damage(stack, stack.processing, unit, 1000);
  },
};
