import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-253 スリングショット
export const effects: CardEffects = {
  // ■スリングショット
  // 対戦相手のユニットがフィールドに出た時、そのユニットがコスト2の場合、それの行動権を消費し、【呪縛】を与える。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.catalog.cost === 2,
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, 'スリングショット', '行動権を消費\n【呪縛】を与える');
    Effect.activate(stack, stack.processing, stack.target, false);
    Effect.keyword(stack, stack.processing, stack.target, '呪縛');
  },
};
