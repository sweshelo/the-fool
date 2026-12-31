import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-074 炎鬼イフリート
export const effects: CardEffects = {
  // ■歌舞伎炎舞
  // このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それにあなたのフィールドにいる【侍】1体につき2000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const count = owner.field.filter(unit => unit.catalog.species?.includes('侍')).length;
    if (!count) return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(stack, '歌舞伎炎舞', '[味方の【侍】×2000]ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, count * 2000);
  },
};
