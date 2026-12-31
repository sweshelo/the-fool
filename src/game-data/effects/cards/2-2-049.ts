import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-049 メイルシュトローム
export const effects: CardEffects = {
  // ■メイルシュトローム
  // あなたのターン終了時、あなたの捨札にカードが20枚以上ある場合、すべてのユニットを破壊する。あなたの捨札を全てデッキに戻す。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.trash.length >= 20;
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'メイルシュトローム', '全ユニットを破壊\n捨札を全てデッキに戻す');
    for (const target of stack.core.players.flatMap(player => player.field))
      Effect.break(stack, self, target);
    for (const card of owner.trash) Effect.move(stack, self, card, 'deck');
  },
};
