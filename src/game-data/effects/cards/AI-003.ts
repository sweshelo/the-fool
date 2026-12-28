import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-003 鬼火の弓取り
// ■消えずの火矢
// このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それに【呪傷】を与え、3000ダメージを与える。
export const effects: CardEffects = {
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!selectable(stack, 'opponents')) return;
    await System.show(stack, '消えずの火矢', '【呪傷】と3000ダメージ');
    const [unit] = await EffectHelper.pickUnit(stack, owner, 'opponents', '呪傷を与えるユニット');
    Effect.keyword(stack, self, unit, '呪傷');
    Effect.damage(stack, self, unit, 3000);
  },
};
