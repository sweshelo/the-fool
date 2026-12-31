import { Evolve } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-137 レトログレス
export const effects: CardEffects = {
  // ■レトログレス
  // 対戦相手のターン開始時、このカードが発動した時に対戦相手の手札にある進化ユニットはターン終了時までフィールドに出すことができない。
  checkTurnStart: stack => stack.source === stack.processing.owner.opponent,
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'レトログレス', '相手は手札にある進化ユニットを出せない');
    for (const card of owner.opponent.hand) {
      if (card instanceof Evolve) Effect.ban(stack, self, card, { event: 'turnEnd', count: 1 });
    }
  },
};
