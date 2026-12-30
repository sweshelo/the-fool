import { EffectHelper, Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■1000年の想い人
  // あなたのターン開始時、あなたのライフが1以下で、あなたのフィールドにユニットが0体以下の場合、あなたのデッキからカードを2枚まで選んで手札に加える。
  checkTurnStart: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.id &&
      owner.life.current <= 1 &&
      owner.field.length <= 0 &&
      owner.deck.length > 0
    );
  },

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    const owner = stack.processing.owner;
    await System.show(stack, '1000年の想い人', 'デッキから2枚まで手札に加える');
    const cards = await EffectHelper.selectCard(
      stack,
      owner,
      owner.deck,
      '手札に加えるカードを選択してください',
      Math.min(owner.deck.length, 2)
    );
    cards.forEach(card => Effect.move(stack, stack.processing, card, 'hand'));
  },
};
