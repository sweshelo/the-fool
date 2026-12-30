import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-033 エクスチェンジ
export const effects: CardEffects = {
  // ■エクスチェンジ
  // ユニットがフィールドに出た時、対戦相手のCPが1以上の場合、対戦相手のCPを-1し、あなたのCPを+1する。
  checkDrive: stack => stack.processing.owner.opponent.cp.current >= 1,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'エクスチェンジ', '対戦相手のCP-1\n自分のCP+1');
    Effect.modifyCP(stack, stack.processing, owner.opponent, -1);
    Effect.modifyCP(stack, stack.processing, owner, 1);
  },
};
