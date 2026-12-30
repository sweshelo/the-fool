import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-240 オーディション
export const effects: CardEffects = {
  // ■オーディション
  // あなたのユニットがフィールドに出た時、あなたのフィールドにユニットが3体以上いる場合、あなたのBPが最も低いユニットからランダムで1体の基本BPを+3000する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length >= 3,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'オーディション', '最もBPが低い味方1体の基本BP+3000');
    const min = Math.min(...owner.field.map(unit => unit.currentBP));
    const [target] = EffectHelper.random(owner.field.filter(unit => unit.currentBP === min));
    if (target) Effect.modifyBP(stack, stack.processing, target, 3000, { isBaseBP: true });
  },
};
