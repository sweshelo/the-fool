import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-026 仮面の座長オットー
// ■起動・代役指名
// あなたの手札から進化ユニット以外のユニットカードを1枚選んで捨てる。そうした場合、このユニットのレベルを+1する。
// ■千の顔
// このユニットがクロックアップした時、あなたの捨札からコストがこのユニットのレベルと等しい進化ユニット以外のユニットカードを1枚選ぶ。それを【特殊召喚】する。
export const effects: CardEffects = {
  isBootable: (_core, self) => self.owner.hand.some(card => card.catalog.type === 'unit'),
  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '起動・代役指名', 'ユニットを捨ててレベル+1');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand.filter(card => card.catalog.type === 'unit'),
      '捨てるユニット'
    );
    Effect.handes(stack, self, card);
    Effect.clock(stack, self, self, 1);
  },
  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const cards = owner.trash.filter(
      (card): card is Unit => EffectHelper.isUnit(card, true) && card.catalog.cost === self.lv
    );
    if (!cards.length || owner.field.length >= stack.core.room.rule.player.max.field) return;
    await System.show(stack, '千の顔', '自身のレベルと同コストを特殊召喚');
    const [unit] = await EffectHelper.selectCard(stack, owner, cards, '特殊召喚するユニット');
    await Effect.summon(stack, self, unit);
  },
};
