import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 7;

// 2-2-039 すくすくグロウイング
export const effects: CardEffects = {
  // ■すくすくグロウイング
  // あなたのターン終了時、あなたの捨札にある消滅しているカードが10枚以上あり、あなたのフィールドにユニットが4体以下の場合、あなたの捨札にある消滅しているカードから進化ユニット以外のコスト7以下のユニットをランダムで1体【特殊召喚】する。そのユニットの基本BPを+2000する。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.delete.length >= 10 &&
      owner.delete.some(canSummon)
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const [target] = EffectHelper.random(owner.delete.filter(canSummon));
    if (!target) return;

    await System.show(
      stack,
      'すくすくグロウイング',
      '消滅したコスト7以下のユニットを特殊召喚\n基本BP+2000'
    );
    const unit = await Effect.summon(stack, self, target);
    if (unit) Effect.modifyBP(stack, self, unit, 2000, { isBaseBP: true });
  },
};
