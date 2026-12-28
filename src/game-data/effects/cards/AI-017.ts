import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-017 暁鐘の女神ホーラ
// ■真夜中の十二時
// このユニットがフィールドに出た時、このユニット以外の全てのユニットの行動権を消費する。
// ■夜明けの一時
// このユニットがアタックした時、このユニット以外のあなたの行動済ユニットと対戦相手の行動済ユニットを1体ずつ選ぶ。選んだあなたのユニットの行動権を回復し、選んだ対戦相手のユニットを消滅させる。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(stack, '真夜中の十二時', '自身以外の行動権を消費');
    for (const unit of [...owner.field, ...opponent.field])
      if (unit !== self) Effect.activate(stack, self, unit, false);
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const ally = (unit: Unit) => unit !== self && unit.owner === owner && !unit.active;
    const enemy = (unit: Unit) => unit.owner === opponent && !unit.active;
    if (!selectable(stack, ally) || !selectable(stack, enemy)) return;
    await System.show(stack, '夜明けの一時', '味方の行動権回復と相手の消滅');
    const [a] = await EffectHelper.pickUnit(stack, owner, ally, '行動権を回復');
    const [b] = await EffectHelper.pickUnit(stack, owner, enemy, '消滅させるユニット');
    Effect.activate(stack, self, a, true);
    Effect.delete(stack, self, b);
  },
};
