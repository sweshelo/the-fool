import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-118 絆の剣士
export const effects: CardEffects = {
  // ■剣世を往く
  // あなたのターン終了時、【侍】ユニットのカードを1枚ランダムで手札に加える。
  // ■信頼の剣
  // このユニットがブロックした時、ターン終了時までこのユニットのBPを+［あなたのフィールドにいる【侍】ユニット×1000］する。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    if (owner.hand.length >= stack.core.room.rule.player.max.hand) return;
    const cards = owner.deck.filter(
      card => card instanceof Unit && card.catalog.species?.includes('侍')
    );
    const [card] = EffectHelper.random(cards);
    if (!card) return;
    await System.show(stack, '剣世を往く', '【侍】ユニットを1枚手札に加える');
    Effect.move(stack, self, card, 'hand');
  },

  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '信頼の剣', 'BP+[【侍】×1000]');
    const count = owner.field.filter(unit => unit.catalog.species?.includes('侍')).length;
    Effect.modifyBP(stack, self, self, count * 1000, { event: 'turnEnd', count: 1 });
  },
};
