import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-048 アラクノフォビア
export const effects: CardEffects = {
  // 【不滅】
  // ■攻撃回避
  // 対戦相手のユニットがアタックした時、このユニットの行動権がある場合、80%の確率でこのユニットの行動権を消費する。
  // ■捕縛行動
  // 対戦相手のユニットがアタックした時、このユニットの行動権がない場合、10%の確率でこのユニットの行動権を回復する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '不滅', 'ダメージを受けない');
    Effect.keyword(stack, self, self, '不滅');
  },

  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    if (stack.source !== self.owner.opponent) return;
    if (self.active) {
      if (Math.random() >= 0.8) return;
      await System.show(stack, '攻撃回避', '行動権を消費');
      Effect.activate(stack, self, self, false);
    } else {
      if (Math.random() >= 0.1) return;
      await System.show(stack, '捕縛行動', '行動権を回復');
      Effect.activate(stack, self, self, true);
    }
  },
};
