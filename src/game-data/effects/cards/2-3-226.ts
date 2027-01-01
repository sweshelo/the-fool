import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    const slots = stack.core.room.rule.player.max.trigger - owner.trigger.length;
    const cards = owner.deck.filter(card => card.catalog.type === 'intercept');
    if (slots <= 0 || !cards.length) return;
    const title = '選略・ルナティックパレード';
    const choice = await EffectHelper.choice(stack, owner, title, [
      { id: '1', description: 'インターセプトを1枚セット' },
      {
        id: '2',
        description: 'CP-2\nインターセプトを2枚セット\nコスト-1',
        condition: owner.cp.current >= 2,
      },
    ]);

    switch (choice) {
      case '1': {
        await System.show(stack, title, 'インターセプトを1枚セット');
        const [card] = EffectHelper.random(cards);
        if (card) Effect.move(stack, self, card, 'trigger');
        break;
      }
      case '2': {
        await System.show(stack, title, 'CP-2\n2枚セットしてコスト-1');
        Effect.modifyCP(stack, self, owner, -2);
        for (const card of EffectHelper.random(cards, Math.min(slots, 2))) {
          Effect.move(stack, self, card, 'trigger');
          Effect.modifyCost(card, -1, { event: 'turnEnd', count: 1 });
        }
        break;
      }
    }
  },
};
