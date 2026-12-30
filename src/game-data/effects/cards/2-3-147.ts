import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-147 リッパー・サイクロン
export const effects: CardEffects = {
  // ■リッパー・サイクロン
  // あなたのユニットがアタックした時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】アタックしたユニット以外の全てのユニットに1000ダメージを与える。
  // 【レベル2】アタックしたユニット以外の全てのユニットに3000ダメージを与える。
  // 【レベル3】アタックしたユニット以外の全てのユニットに5000ダメージを与える。このインターセプトを手札に戻す。
  checkAttack: stack =>
    stack.source === stack.processing.owner &&
    (stack.processing.lv === 3 ||
      stack.core.players.flatMap(player => player.field).some(unit => unit !== stack.target)),
  onAttack: async (stack: StackWithCard) => {
    const lv = stack.processing.lv;
    const damage = 1000 + (lv - 1) * 2000;
    await System.show(
      stack,
      'リッパー・サイクロン',
      lv === 3
        ? 'アタックしたユニット以外に5000ダメージ\nこのカードを手札に戻す'
        : `アタックしたユニット以外に${damage}ダメージ`
    );
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      if (unit !== stack.target) Effect.damage(stack, stack.processing, unit, damage);
    }
    if (lv === 3) Effect.bounce(stack, stack.processing, stack.processing, 'hand');
  },
};
