import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-098 ナチュラルフルーツ
export const effects: CardEffects = {
  // ■ナチュラルフルーツ
  // あなたのユニットがフィールドに出た時、それの基本BPを+2000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, 'ナチュラルフルーツ', '基本BP+2000');
    Effect.modifyBP(stack, self, stack.target, 2000, { isBaseBP: true });
  },
};
