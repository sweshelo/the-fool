import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkDrive: stack => stack.source.id === stack.processing.owner.id,
  onDrive: async (stack: StackWithCard): Promise<void> => {
    await System.show(
      stack,
      '強欲の代償',
      'カードを2枚引く\nジョーカーゲージを0にする\n2ライフダメージ'
    );
    const player = stack.processing.owner;
    EffectTemplate.draw(player, stack.core);
    EffectTemplate.draw(player, stack.core);
    Effect.modifyJokerGauge(stack, stack.processing, player, -player.joker.gauge);
    Effect.modifyLife(stack, stack.processing, player, -2);
  },

  checkTurnStart: stack => stack.source.id === stack.processing.owner.id,
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, '強欲の代償', 'カードを1枚引く');
    EffectTemplate.draw(stack.processing.owner, stack.core);
  },
};
