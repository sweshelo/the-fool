import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-051 フェニックスの羽根
export const effects: CardEffects = {
  // ■フェニックスの羽根
  // あなたのユニットがプレイヤーアタックに成功した時、それをあなたの手札に戻し、対戦相手の全てのユニットに1000ダメージを与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    stack.source instanceof Unit &&
    EffectHelper.presence(stack, stack.source) === 'present',
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.source instanceof Unit)) return;
    await System.show(
      stack,
      'フェニックスの羽根',
      'アタックしたユニットを手札に戻す\n敵全体に1000ダメージ'
    );
    Effect.bounce(stack, stack.processing, stack.source, 'hand');
    for (const unit of owner.opponent.field) Effect.damage(stack, stack.processing, unit, 1000);
  },
};
