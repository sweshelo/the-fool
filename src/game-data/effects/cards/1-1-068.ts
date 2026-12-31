import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-068 ブラックマスク
export const effects: CardEffects = {
  // ■ブラックマスク
  // あなたのユニットが破壊された時、お互いのトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // あなたの捨札にあるカードをランダムで1枚手札に加える。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      (owner.trigger.some(card => card !== stack.processing) ||
        owner.opponent.trigger.length > 0 ||
        (owner.trash.length > 0 && owner.hand.length < stack.core.room.rule.player.max.hand))
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'ブラックマスク',
      'お互いのトリガーゾーンのカードを1枚ずつ破壊\n捨札から1枚回収'
    );
    for (const player of [owner, owner.opponent]) {
      const [target] = EffectHelper.random(player.trigger);
      if (target) Effect.break(stack, self, target);
    }
    if (owner.hand.length >= stack.core.room.rule.player.max.hand) return;
    const [card] = EffectHelper.random(owner.trash);
    if (card) Effect.move(stack, self, card, 'hand');
  },
};
