import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-025 静海ピスケス
export const effects: CardEffects = {
  // ■海原のだいぼうけん
  // <span class="font_p">［▲3］</span>このユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、対戦相手のユニットを1体選ぶ。それに【沈黙】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 3) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '海原のだいぼうけん', '敵1体に【沈黙】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【沈黙】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '沈黙');
  },
};
