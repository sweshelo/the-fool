import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-269 鎮圧の森
export const effects: CardEffects = {
  // ■鎮圧の森
  // 対戦相手のユニットがアタックした時、対戦相手のCPを-2する。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.cp.current > 0,
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '鎮圧の森', '相手のCP-2');
    Effect.modifyCP(stack, stack.processing, owner.opponent, -2);
  },
};
