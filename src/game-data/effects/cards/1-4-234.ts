import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-234 底なしの毒沼
export const effects: CardEffects = {
  // ■底なしの毒沼
  // あなたのユニットがフィールドに出た時、お互いのCPを-12する。あなたはカードを1枚引く。
  checkDrive: stack => stack.source.id === stack.processing.owner.id,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '底なしの毒沼', 'お互いのCP-12\nカードを1枚引く');
    Effect.modifyCP(stack, stack.processing, owner, -12);
    Effect.modifyCP(stack, stack.processing, owner.opponent, -12);
    EffectTemplate.draw(owner, stack.core);
  },
};
