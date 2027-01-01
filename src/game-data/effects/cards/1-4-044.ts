import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-044 裏切りの刃
export const effects: CardEffects = {
  // ■裏切りの刃
  // 対戦相手のユニットがフィールドに出た時、対戦相手のフィールドにユニットが2体以上いる場合、対戦相手のユニットからランダムで1体にフィールドに出たユニットのBPと等しいダメージを与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.processing.owner.opponent.field.length >= 2,
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '裏切りの刃', 'ランダムで1体に[フィールドに出たユニットのBP]ダメージ');
    const [target] = EffectHelper.random(stack.processing.owner.opponent.field);
    if (target) Effect.damage(stack, stack.processing, target, stack.target.currentBP);
  },
};
