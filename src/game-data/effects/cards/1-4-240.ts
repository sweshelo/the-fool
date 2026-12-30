import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-240 オーディション
export const effects: CardEffects = {
  // ■オーディション
  // あなたのユニットがフィールドに出た時、あなたのフィールドにユニットが3体以上いる場合、あなたのBPが最も低いユニットからランダムで1体の基本BPを+3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length >= 3,
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, 'オーディション', 'BPが最も低いユニットの基本BP+3000');
    const field = stack.processing.owner.field;
    const min = Math.min(...field.map(unit => unit.currentBP));
    const [target] = EffectHelper.random(field.filter(unit => unit.currentBP === min));
    if (target) Effect.modifyBP(stack, stack.processing, target, 3000, { isBaseBP: true });
  },
};
