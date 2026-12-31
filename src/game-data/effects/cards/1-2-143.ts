import type { Player } from '@/package/core/class/Player';
import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canPay = (owner: Player) => (unit: Unit) =>
  unit.owner === owner && unit.active && !unit.leaving;

// 1-2-143 エターナル・シャイン
export const effects: CardEffects = {
  // ■エターナル・シャイン
  // 対戦相手のターン開始時、あなたのユニットを2体選ぶ。それらの行動権を消費する。そうした場合、対戦相手のユニットを2体まで選ぶ。それらの行動権を消費する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, canPay(owner), owner, 2) &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'エターナル・シャイン',
      '自ユニット2体の行動権を消費\n相手ユニット2体までの行動権を消費'
    );
    const cost = await EffectHelper.pickUnit(
      stack,
      owner,
      canPay(owner),
      '行動権を消費する自ユニットを選択してください',
      2
    );
    if (cost.length !== 2) return;
    for (const unit of cost) Effect.activate(stack, self, unit, false);
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費する相手ユニットを選択してください',
      2
    );
    for (const target of targets) Effect.activate(stack, self, target, false);
  },
};
