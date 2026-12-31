import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-356 スプラッシュフォール
export const effects: CardEffects = {
  // ■スプラッシュフォール
  // あなたのユニットがフィールドに出た時、あなたは手札を3枚選んで捨てる。そうした場合、あなたはカードを4枚引く。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.hand.length >= 3;
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, 'スプラッシュフォール', '手札を3枚捨てる\nカードを4枚引く');
    const cards = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください',
      3
    );
    if (cards.length !== 3) return;
    for (const card of cards) Effect.break(stack, self, card);
    EffectHelper.repeat(4, () => EffectTemplate.draw(owner, stack.core));
  },
};
