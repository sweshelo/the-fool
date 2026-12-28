import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { returningToHand, selectable } from '../engine/festival';

// AI-015 夜明けを運ぶグリフ
// 【無我の境地】
// ■東の空へ
// このユニットがフィールドに出た時、あなたの行動済ユニットを1体選ぶ。それをあなたの手札に戻す。そうした場合、対戦相手の行動済ユニットを1体選ぶ。それを消滅させる。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '無我の境地', '相手の効果による行動権消費を防ぐ');
    Effect.keyword(stack, self, self, '無我の境地');
    const ally = (unit: Unit) => unit.owner === owner && !unit.active;
    if (!selectable(stack, ally)) return;
    await System.show(stack, '東の空へ', '味方を手札に戻し相手を消滅');
    const [unit] = await EffectHelper.pickUnit(stack, owner, ally, '手札に戻すユニット');
    Effect.bounce(stack, self, unit);
    if (!returningToHand(unit)) return;
    const enemy = (unit: Unit) => unit.owner === owner.opponent && !unit.active;
    if (selectable(stack, enemy)) {
      const [target] = await EffectHelper.pickUnit(stack, owner, enemy, '消滅させるユニット');
      Effect.delete(stack, self, target);
    }
  },
};
