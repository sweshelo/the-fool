import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-025 浸食のミュウ
export const effects: CardEffects = {
  // ■ミュータンス・レディ
  // 対戦相手の手札が2枚以下の場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、青属性以外のユニットの基本BPを-1000する。
  // このユニット以外のあなたのユニットが破壊されるたび、あなたの全ての青属性ユニットのレベルを+1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const targets = stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.color !== Color.BLUE);
    if (owner.opponent.hand.length > 2 || !targets.length) return;
    await System.show(stack, 'ミュータンス・レディ', '青属性以外の全ユニットの基本BP-1000');
    for (const unit of targets) Effect.modifyBP(stack, self, unit, -1000, { isBaseBP: true });
  },

  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      owner.opponent.hand.length > 2 ||
      !(stack.target instanceof Unit) ||
      stack.target === self ||
      stack.target.owner !== owner ||
      self.leaving
    )
      return;
    const targets = owner.field.filter(
      unit => unit.catalog.color === Color.BLUE && !unit.leaving && unit.lv < 3
    );
    if (!targets.length) return;
    await System.show(stack, 'ミュータンス・レディ', '味方の青属性ユニットのレベル+1');
    for (const unit of targets) Effect.clock(stack, self, unit, 1);
  },
};
