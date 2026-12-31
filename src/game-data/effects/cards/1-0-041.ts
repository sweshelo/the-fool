import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-041 フォクスコマンドー
export const effects: CardEffects = {
  // ■チェンジ
  // このユニットがオーバークロックした時、あなたは手札を2枚選んで捨てる。そうした場合、あなたはカードを2枚引く。
  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.hand.length < 2) return;

    await System.show(stack, 'チェンジ', '手札を2枚捨てる\nカードを2枚引く');
    const cards = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください',
      2
    );
    if (cards.length !== 2) return;
    cards.forEach(card => Effect.handes(stack, self, card));
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
