import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-140 お前のものは俺のもの
export const effects: CardEffects = {
  // ■お前のものは俺のもの
  // あなたのユニットが戦闘に勝利した時、対戦相手のトリガーゾーンにあるカードをランダムで1枚作成し、あなたのトリガーゾーンにセットする。そのカードを破壊する。
  checkWin: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      owner.opponent.trigger.length > 0
    );
  },
  onWin: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'お前のものは俺のもの',
      '相手のトリガーゾーンから1枚作成してセット\n元のカードを破壊'
    );
    const [card] = EffectHelper.random(owner.opponent.trigger);
    if (card && Effect.make(stack, owner, card, 'trigger')) Effect.break(stack, self, card);
  },
};
