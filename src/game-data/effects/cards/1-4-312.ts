import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-312 アンデッドビルダー
export const effects: CardEffects = {
  // ■COOLマッスル
  // あなたのフィールドに【巨人】ユニットが4体以上いる時、このユニットに【不滅】を与える。
  // ■漆黒の筋肉
  // あなたのユニットがブロックした時、対戦相手のユニット1体を選ぶ。それに【沈黙】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'COOLマッスル', '味方の【巨人】が4体以上なら【不滅】を得る');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: 'COOLマッスル',
      condition: () =>
        self.owner.field.filter(unit => unit.catalog.species?.includes('巨人')).length >= 4,
      effect: (_, source) => Effect.keyword(stack, self, self, '不滅', { source }),
    });
  },

  onBlock: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit) || stack.target.owner !== owner) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '漆黒の筋肉', '敵1体に【沈黙】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【沈黙】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '沈黙');
  },
};
