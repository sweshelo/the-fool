import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-095 ポイズンリーフ
export const effects: CardEffects = {
  // ■ポイズンリーフ
  // 対戦相手のユニットがフィールドに出た時、それの基本BPを-2000する。対戦相手のCPを-1する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'ポイズンリーフ', '基本BP-2000\n相手のCP-1');
    Effect.modifyBP(stack, stack.processing, stack.target, -2000, { isBaseBP: true });
    Effect.modifyCP(stack, stack.processing, owner.opponent, -1);
  },
};
