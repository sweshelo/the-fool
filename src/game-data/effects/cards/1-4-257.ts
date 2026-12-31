import { type Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) &&
  card.catalog.cost <= 3 &&
  card.catalog.species?.includes('天使') === true;

// 1-4-257 エンジェルサークル
export const effects: CardEffects = {
  // ■エンジェルサークル
  // あなたの【天使】ユニットが破壊された時、あなたのフィールドにユニットが4体以下の場合、あなたの捨札にある進化ユニットカード以外のコスト3以下の【天使】ユニットを1体【特殊召喚】する。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      stack.target.catalog.species?.includes('天使') === true &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(canSummon)
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'エンジェルサークル', '捨札からコスト3以下の【天使】を【特殊召喚】');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trash.filter(canSummon),
      '特殊召喚するカードを選択してください'
    );
    await Effect.summon(stack, self, card);
  },
};
