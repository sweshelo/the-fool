import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-079 ダインスレイフ
export const effects: CardEffects = {
  // ■ダインスレイフ
  // あなたのユニットがアタックした時、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      owner.opponent.trigger.length > 0
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const [card] = EffectHelper.random(self.owner.opponent.trigger);
    if (!card) return;

    await System.show(stack, 'ダインスレイフ', 'トリガーゾーンを1枚破壊');
    Effect.break(stack, self, card);
  },
};
