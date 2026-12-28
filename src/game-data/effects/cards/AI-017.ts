import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-017 暁鐘の女神ホーラ
// ■真夜中の十二時
// このユニットがフィールドに出た時、このユニット以外の全てのユニットの行動権を消費する。
// ■夜明けの一時
// このユニットがアタックした時、このユニット以外のあなたの行動済ユニットと対戦相手の行動済ユニットを1体ずつ選ぶ。選んだあなたのユニットの行動権を回復し、選んだ対戦相手のユニットを消滅させる。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!self.owner.opponent.field.length && self.owner.field.length === 1) return;
    await System.show(stack, '真夜中の十二時', '自身以外の全ユニットの行動権を消費');
    EffectHelper.exceptSelf(stack.core, self, unit => Effect.activate(stack, self, unit, false));
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const ally = (unit: Unit) => unit !== self && unit.owner === owner && !unit.active;
    const enemy = (unit: Unit) => unit.owner === opponent && !unit.active;
    if (
      !EffectHelper.isUnitSelectable(stack.core, ally, owner) ||
      !EffectHelper.isUnitSelectable(stack.core, enemy, owner)
    )
      return;
    await System.show(stack, '夜明けの一時', '味方の行動権を回復\n敵ユニットを消滅');
    const [allyTarget] = await EffectHelper.pickUnit(
      stack,
      owner,
      ally,
      '行動権を回復するユニットを選んでください。'
    );
    const [enemyTarget] = await EffectHelper.pickUnit(
      stack,
      owner,
      enemy,
      '消滅させるユニットを選んでください。'
    );
    Effect.activate(stack, self, allyTarget, true);
    Effect.delete(stack, self, enemyTarget);
  },
};
