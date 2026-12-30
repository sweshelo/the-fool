import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-124 魔光結集
export const effects: CardEffects = {
  // ■魔光結集
  // あなたのユニットがフィールドに出た時、あなたのCPを+［対戦相手のCP×1］する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.opponent.cp.current > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '魔光結集', 'CP+[対戦相手のCP×1]');
    Effect.modifyCP(stack, stack.processing, owner, owner.opponent.cp.current);
  },
};
