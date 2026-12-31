import { type Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-047 ダルタニャン
export const effects: CardEffects = {
  // ■チャージ
  // このユニットがフィールドに出た時、あなたのCPを+2する。
  // ■ドロー
  // このユニットがアタックした時、あなたはカードを1枚引く。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'チャージ', 'CP+2');
    Effect.modifyCP(stack, self, owner, 2);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ドロー', 'カードを1枚引く');
    EffectTemplate.draw(owner, stack.core);
  },
};
