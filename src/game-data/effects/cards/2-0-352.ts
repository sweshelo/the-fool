import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-352 毒姫の誘惑
export const effects: CardEffects = {
  // ■毒姫の誘惑
  // あなたがプレイヤーアタックを受けた時、アタックしたユニットを消滅させる。あなたのライフを+1する。（ライフは9以上にはならない）
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    stack.source instanceof Unit &&
    EffectHelper.presence(stack, stack.source) === 'present',
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.source instanceof Unit)) return;
    await System.show(stack, '毒姫の誘惑', 'アタックしたユニットを消滅\nライフ+1');
    Effect.delete(stack, stack.processing, stack.source);
    Effect.modifyLife(stack, stack.processing, owner, 1);
  },
};
