import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  checkPlayerAttack: stack => stack.target?.id === stack.processing.owner.id,
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '時の門番', 'ジョーカーゲージ+10%\nトリガーカードを1枚引く');
    Effect.modifyJokerGauge(stack, stack.processing, owner, 10);
    EffectTemplate.reinforcements(stack, owner, { type: ['trigger'] });
  },
};
