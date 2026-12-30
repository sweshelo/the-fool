import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkDrive: stack => stack.processing.owner.opponent.cp.current >= 1,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'エクスチェンジ', '対戦相手のCP-1\n自分のCP+1');
    Effect.modifyCP(stack, stack.processing, owner.opponent, -1);
    Effect.modifyCP(stack, stack.processing, owner, 1);
  },
};
