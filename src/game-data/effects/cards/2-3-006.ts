import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-006 潔王ヴェルフェゴール
export const effects: CardEffects = {
  // ■閑処への趨走
  // このユニットがフィールドに出た時、あなたのフィールドに【巨人】ユニットが2体以下の場合、このユニットを消滅させる。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const giants = self.owner.field.filter(unit => unit.catalog.species?.includes('巨人'));
    if (giants.length > 2) return;

    await System.show(stack, '閑処への趨走', '自身を消滅');
    Effect.delete(stack, self, self);
  },
};
