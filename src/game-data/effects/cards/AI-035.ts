import type { CardEffects, StackWithCard } from '../schema/types';
import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
function beast(card: Card) {
  return (
    card instanceof Unit &&
    card.catalog.species?.some(species => species === '獣' || species === '神獣')
  );
}
// AI-035 角笛士フィンカ
// ■起動・おいで、相棒！
// このユニットの行動権を消費する。そうした場合、あなたの手札にある【獣】か【神獣】のユニットカードを1枚選ぶ。ターン終了時までそれのコストを-1する。元のコストが5以上の場合、代わりに-2する。
export const effects: CardEffects = {
  isBootable: (_core, self) => self.active && self.owner.hand.some(beast),
  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '起動・おいで、相棒！',
      '自身の行動権を消費\n手札の【獣】か【神獣】のコスト-1（元のコストが5以上は-2）'
    );
    Effect.activate(stack, self, self, false);
    if (self.active) return;
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand.filter(beast),
      'コストを下げるユニットを選んでください。'
    );
    Effect.modifyCost(card, card.catalog.cost >= 5 ? -2 : -1, { event: 'turnEnd', count: 1 });
  },
};
