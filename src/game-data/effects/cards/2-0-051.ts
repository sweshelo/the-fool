import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-051 強運の狙撃
export const effects: CardEffects = {
  // ■強運の狙撃
  // あなたのユニットがフィールドに出た時、対戦相手のトリガーゾーンに3枚以上カードがある場合、対戦相手のトリガーゾーンにあるカードを2枚までランダムで破壊する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.trigger.length >= 3;
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '強運の狙撃', '相手のトリガーゾーンを2枚まで破壊');
    for (const card of EffectHelper.random(owner.opponent.trigger, 2))
      Effect.break(stack, self, card);
  },
};
