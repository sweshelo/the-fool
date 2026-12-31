import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-064 生命の暴走
export const effects: CardEffects = {
  // ■生命の暴走
  // あなたがプレイヤーアタックを受けた時、プレイヤーアタックしたユニットを破壊する。対戦相手は手札を1枚ランダムで捨てる。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    EffectHelper.presence(stack, stack.source) === 'present',
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.source instanceof Unit)) return;
    await System.show(
      stack,
      '生命の暴走',
      'アタックしたユニットを破壊\n相手は手札をランダムで1枚捨てる'
    );
    Effect.break(stack, self, stack.source);
    const [card] = EffectHelper.random(owner.opponent.hand);
    if (card) Effect.break(stack, self, card);
  },
};
