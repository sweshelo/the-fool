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
    const targets = stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit !== stack.target);
    switch (stack.processing.lv) {
      case 1:
        await System.show(stack, 'リッパー・サイクロン', 'アタックしたユニット以外に1000ダメージ');
        targets.forEach(unit => Effect.damage(stack, stack.processing, unit, 1000));
        break;
      case 2:
        await System.show(stack, 'リッパー・サイクロン', 'アタックしたユニット以外に3000ダメージ');
        targets.forEach(unit => Effect.damage(stack, stack.processing, unit, 3000));
        break;
      case 3:
        await System.show(
          stack,
          'リッパー・サイクロン',
          'アタックしたユニット以外に5000ダメージ\nこのカードを手札に戻す'
        );
        targets.forEach(unit => Effect.damage(stack, stack.processing, unit, 5000));
        Effect.bounce(stack, stack.processing, stack.processing, 'hand');
        break;
    }
  },
};
