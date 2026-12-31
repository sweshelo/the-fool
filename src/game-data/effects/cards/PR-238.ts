import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-238 自愛の湖
export const effects: CardEffects = {
  // ■自愛の湖
  // あなたのユニットがプレイヤーアタックに成功した時、それをあなたの手札に作成する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner.opponent &&
      stack.source instanceof Unit &&
      owner.hand.length < stack.core.room.rule.player.max.hand
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.source instanceof Unit)) return;

    await System.show(stack, '自愛の湖', 'アタックしたユニットを手札に作成');
    Effect.make(stack, owner, stack.source);
  },
};
