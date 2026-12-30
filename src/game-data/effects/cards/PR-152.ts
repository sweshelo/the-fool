import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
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

    await EffectHelper.combine(stack, [
      {
        title: '強襲の鏑矢',
        description: '[【戦士】×1]体の行動権を消費',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          const targets = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            '行動権を消費するユニットを選択してください',
            owner.field.filter(unit => unit.catalog.species?.includes('戦士')).length
          );
          targets.forEach(unit => Effect.activate(stack, self, unit, false));
        },
      },
      {
        title: '即妙の陣',
        description: '味方全体のBP+[敵の行動済ユニット×1000]',
        effect: () => {}, // BP補正は fieldEffect で適用
      },
    ]);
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
