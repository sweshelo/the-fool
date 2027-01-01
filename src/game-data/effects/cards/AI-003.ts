import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-003 鬼火の弓取り
// ■消えずの火矢
// このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それが【呪傷】を持つ場合、それに5000ダメージを与える。そうでない場合、それに【呪傷】を与え、3000ダメージを与える。
export const effects: CardEffects = {
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '消えずの火矢', '【呪傷】を付与＋3000ダメージ／呪傷なら5000ダメージ');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選んでください。'
    );
    if (unit.hasKeyword('呪傷')) {
      Effect.damage(stack, self, unit, 5000);
      return;
    }
    Effect.keyword(stack, self, unit, '呪傷');
    Effect.damage(stack, self, unit, 3000);
  },
};
