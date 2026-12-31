import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-062 台風の目
export const effects: CardEffects = {
  // ■台風の目
  // あなたのユニットがプレイヤーアタックに成功した時、そのユニット以外の全てのユニットに3000ダメージを与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    stack.core.players.some(player =>
      player.field.some(unit => unit !== stack.source && !unit.leaving)
    ),
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, '台風の目', 'アタッカー以外に3000ダメージ');
    stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit !== stack.source && !unit.leaving)
      .forEach(unit => Effect.damage(stack, self, unit, 3000));
  },
};
