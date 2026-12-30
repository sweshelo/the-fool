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

    await System.show(stack, '不滅', '【不滅】を得る');
    Effect.keyword(stack, self, self, '不滅');
  },

  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    if (stack.source !== owner.opponent) return;
    const active = self.active;
    if (Math.random() >= (active ? 0.8 : 0.1)) return;
    await System.show(
      stack,
      active ? '攻撃回避' : '捕縛行動',
      active ? '行動権を消費' : '行動権を回復'
    );
    Effect.activate(stack, self, self, !active);
  },
};
