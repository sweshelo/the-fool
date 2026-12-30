import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-127 リフレイン
export const effects: CardEffects = {
  // ■リフレイン
  // ユニットがオーバークロックした時、それのレベルを1にする。
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のジョーカーゲージを5%減少させる。
  checkOverclock: stack =>
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.lv > 1,
  onOverclock: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'リフレイン', 'レベルを1にする');
    Effect.clock(stack, stack.processing, stack.target, 1 - stack.target.lv);
  },

  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.joker.gauge > 0,
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'リフレイン', '相手のジョーカーゲージ-5%');
    Effect.modifyJokerGauge(stack, stack.processing, owner.opponent, -5);
  },
};
