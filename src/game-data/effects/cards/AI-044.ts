import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';

// AI-044 影絵師ムラクモ
// ■影絵・百鬼夜行
// このユニットがフィールドに出た時、あなたのデッキからあなたの手札にあるカードと同名のカードを1枚ランダムで手札に加える。
// ■影絵・月隠れ
// このユニット以外のあなたの【忍者】ユニットに【隠密】を与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(
      owner.deck.filter(card => owner.hand.some(held => held.catalog.name === card.catalog.name))
    );
    if (!card) return;
    await System.show(stack, '影絵・百鬼夜行', '手札と同名のカードを1枚引く');
    Effect.move(stack, self, card, 'hand');
  },
  fieldEffect: (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: '影絵・月隠れ',
      condition: unit => unit !== self && unit.catalog.species?.includes('忍者'),
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.keyword(stack, self, unit, '隠密', { source });
      },
    });
  },
};
