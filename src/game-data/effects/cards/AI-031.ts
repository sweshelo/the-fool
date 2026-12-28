import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { System, EffectTemplate } from '..';

// AI-031 くるみ運びのリッカ
// ■大きな背中
// このユニットがフィールドに出た時、あなたのフィールドにコスト4以上のユニットがいる場合、あなたはカードを1枚引く。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.field.some(unit => unit.catalog.cost >= 4)) return;
    await System.show(stack, '大きな背中', 'カードを1枚引く');
    EffectTemplate.draw(owner, stack.core);
  },
};
