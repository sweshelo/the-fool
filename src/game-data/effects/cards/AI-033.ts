import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect } from '..';
import { PermanentEffect } from '../engine/permanent';

// AI-033 木の実の鼓笛隊
// ■ちいさな行進曲
// このユニット以外のあなたのコスト2以下のユニットのBPを+2000する。
export const effects: CardEffects = {
  fieldEffect: (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'ちいさな行進曲',
      condition: card => card !== self && card.catalog.cost <= 2,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, 2000, { source });
      },
    });
  },
};
