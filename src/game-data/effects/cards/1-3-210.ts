import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-210 ロイヤルソルジャー
export const effects: CardEffects = {
  // ■不屈の騎士道精神
  // あなたのフィールドの【戦士】ユニットのBPを+1000し、【不屈】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, '不屈の騎士道精神', '味方の【戦士】のBP+1000\n【不屈】を与える');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    EffectTemplate.supporter(stack, '戦士', 1000);
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: '不屈の騎士道精神',
      condition: unit => unit.catalog.species?.includes('戦士'),
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.keyword(stack, self, unit, '不屈', { source });
      },
    });
  },
};
