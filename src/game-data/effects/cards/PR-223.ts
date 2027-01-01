import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-223 生命船
export const effects: CardEffects = {
  // ■生命船
  // あなたのユニットがフィールドに出た時、対戦相手の捨札にあるカードを1枚選ぶ。それをあなたの手札に作成し、消滅させる。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.opponent.trash.length > 0 &&
      owner.hand.length < stack.core.room.rule.player.max.hand
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '生命船', '相手の捨札から1枚手札に作成\n元のカードを消滅');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.opponent.trash,
      '作成するカードを選択してください'
    );
    if (Effect.make(stack, owner, card)) Effect.delete(stack, self, card);
  },
};
