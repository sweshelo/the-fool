import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getCandidates = (stack: StackWithCard): Unit[] =>
  stack.processing.owner.trash.filter(
    (card): card is Unit =>
      card instanceof Unit &&
      card.catalog.type === 'unit' &&
      card.catalog.cost <= 3 &&
      card.catalog.color === Color.PURPLE
  );

export const effects: CardEffects = {
  // ■不吉な予感
  // 対戦相手のターン終了時、あなたの手札が1枚以上あり、あなたのフィールドのユニットが4体以下の場合、あなたの捨札にある進化ユニット以外のコスト3以下の紫属性ユニットをランダムで1体【特殊召喚】する。あなたは手札のカードを1枚選んで捨てる。
  checkTurnEnd: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      owner.hand.length >= 1 &&
      owner.field.length <= 4 &&
      getCandidates(stack).length > 0
    );
  },

  onTurnEnd: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '不吉な予感', '捨札から【特殊召喚】\n手札を1枚捨てる');

    const [target] = EffectHelper.random(getCandidates(stack));
    if (target) await Effect.summon(stack, self, target);

    if (owner.hand.length === 0) return;
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, self, card);
  },
};
