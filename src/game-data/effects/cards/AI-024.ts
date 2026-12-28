import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-024 首斬りシザーズ
// ■主役交代
// このユニットがフィールドに出た時、対戦相手のフィールドにレベル2以上のユニットがいる場合、あなたのユニットを1体選んで破壊する。そうした場合、対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const enemy = (unit: Unit) => unit.owner === opponent && unit.lv >= 2;
    if (!opponent.field.some(enemy) || !selectable(stack, 'owns')) return;
    await System.show(stack, '主役交代', '味方を破壊し相手のレベル2以上を破壊');
    const [ally] = await EffectHelper.pickUnit(stack, owner, 'owns', '破壊する味方');
    Effect.break(stack, self, ally);
    if (ally.leaving?.destination === 'trash' && selectable(stack, enemy)) {
      const [unit] = await EffectHelper.pickUnit(stack, owner, enemy, '破壊する相手');
      Effect.break(stack, self, unit);
    }
  },
};
