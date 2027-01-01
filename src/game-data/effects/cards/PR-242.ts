import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkTurnStart: (stack: StackWithCard) => {
    return stack.processing.owner.id !== stack.core.getTurnPlayer().id;
  },

  onTurnStart: async (stack: StackWithCard) => {
    const intercepts =
      stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand
        ? stack.processing.owner.deck.filter(card => card.catalog.type === 'intercept')
        : [];
    await System.show(
      stack,
      '佳人の午後',
      `コスト7以上をフィールドに出せない${intercepts.length > 0 ? '\nインターセプトカードを選んで引く' : ''}`
    );
    stack.processing.owner.opponent.hand
      .filter(card => card.catalog.cost >= 7 && card instanceof Unit)
      .forEach(card => Effect.ban(stack, stack.processing, card, { event: 'turnEnd', count: 1 }));

    if (intercepts.length > 0) {
      const [target] = await EffectHelper.selectCard(
        stack,
        stack.processing.owner,
        intercepts,
        '手札に加えるカードを選択してください',
        1
      );
      Effect.move(stack, stack.processing, target, 'hand');
    }
  },
};
