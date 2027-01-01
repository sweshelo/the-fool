import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-144 封縛の御札
export const effects: CardEffects = {
  // ■封縛の御札
  // あなたのユニットがブロックした時、それに【呪縛】を与え、ターン終了時までBPを+5000する。
  checkBlock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onBlock: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '封縛の御札', '【呪縛】を与える\nBP+5000');
    Effect.keyword(stack, stack.processing, stack.target, '呪縛');
    Effect.modifyBP(stack, stack.processing, stack.target, 5000, { event: 'turnEnd', count: 1 });
  },
};
