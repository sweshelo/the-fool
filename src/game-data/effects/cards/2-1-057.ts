import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-057 大気汚染
export const effects: CardEffects = {
  // ■大気汚染
  // あなたのユニットがフィールドに出た時、あなたのトリガーゾーンの枚数が対戦相手のトリガーゾーンの枚数より多い場合、お互いのトリガーゾーンにあるカードを全て破壊する。
  // あなたと対戦相手のトリガーゾーンに合計8枚カードがある場合、対戦相手のトリガーゾーンにあるカードを全て破壊する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      (owner.trigger.length > owner.opponent.trigger.length ||
        owner.trigger.length + owner.opponent.trigger.length === 8)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    // 解決時には発動したこのカードがトリガーゾーンを離れている。
    const full = owner.trigger.length + owner.opponent.trigger.length + 1 === 8;

    await System.show(
      stack,
      '大気汚染',
      full ? '相手のトリガーゾーンを全て破壊' : 'お互いのトリガーゾーンを全て破壊'
    );
    if (!full) {
      for (const card of owner.trigger) Effect.break(stack, self, card);
    }
    for (const card of owner.opponent.trigger) Effect.break(stack, self, card);
  },
};
