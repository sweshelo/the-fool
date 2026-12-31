import { Intercept } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-260 降霊の儀式
export const effects: CardEffects = {
  // ■降霊の儀式
  // あなたのユニットがフィールドに出た時、あなたの捨札にあるインターセプトカードを1枚選ぶ。それを手札に加える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(card => card instanceof Intercept)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '降霊の儀式', '捨札からインターセプトカードを1枚回収');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trash.filter(card => card instanceof Intercept),
      '手札に加えるカードを選択してください'
    );
    Effect.move(stack, self, card, 'hand');
  },
};
