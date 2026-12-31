import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-222 煌く威令
export const effects: CardEffects = {
  // ■煌く威令
  // あなたのターン開始時、あなたの捨札にある消滅しているカードが10枚以上ある場合、あなたの捨札にある消滅しているカードを2枚選ぶ。それを手札に加える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.delete.length >= 10 &&
      owner.hand.length < stack.core.room.rule.player.max.hand
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '煌く威令', '消滅したカードを2枚回収');
    const count = Math.min(2, stack.core.room.rule.player.max.hand - owner.hand.length);
    const cards = await EffectHelper.selectCard(
      stack,
      owner,
      owner.delete,
      '手札に加えるカードを選択してください',
      count
    );
    for (const card of cards) Effect.move(stack, self, card, 'hand');
  },
};
