import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-152 遊撃サジタリウス
export const effects: CardEffects = {
  // ■強襲の鏑矢
  // このユニットがフィールドに出た時、対戦相手のユニットを［あなたのフィールドにいる【戦士】×1］体選ぶ。それの行動権を消費する。
  // ■即妙の陣
  // あなたのユニットのBPを+［対戦相手の行動済ユニット×1000］する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const count = owner.field.filter(unit => unit.catalog.species?.includes('戦士')).length;
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(
      stack,
      '強襲の鏑矢＆即妙の陣',
      '[【戦士】×1]体の行動権を消費\n味方全体のBP+[敵の行動済ユニット×1000]'
    );
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '行動権を消費するユニットを選択してください',
      count
    );
    targets.forEach(unit => Effect.activate(stack, self, unit, false));
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: '即妙の陣',
      effect: (unit, source) => {
        if (!(unit instanceof Unit)) return;
        Effect.dynamicBP(
          stack,
          self,
          unit,
          target => target.owner.opponent.field.filter(other => !other.active).length * 1000,
          { source }
        );
      },
    });
  },
};
