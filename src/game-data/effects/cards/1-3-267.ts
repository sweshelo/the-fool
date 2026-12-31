import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-267 古代生物再生
export const effects: CardEffects = {
  // ■古代生物再生
  // あなたのユニットがフィールドに出た時、あなたの捨札にあるカードを3枚選ぶ。それらをデッキに戻す。あなたはカードを1枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.trash.length >= 3;
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '古代生物再生', '捨札から3枚デッキに戻す\nカードを1枚引く');
    const cards = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trash,
      'デッキに戻すカードを選択してください',
      3
    );
    if (cards.length !== 3) return;
    for (const card of cards) Effect.move(stack, self, card, 'deck');
    EffectTemplate.draw(owner, stack.core);
  },
};
