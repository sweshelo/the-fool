import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

function isOutnumbered({ owner }: Unit) {
  return owner.opponent.field.length > owner.field.length;
}

// 1-3-229 緑湖のアイリス
export const effects: CardEffects = {
  // ■レイクエイド
  // 対戦相手のフィールドにいるユニット数があなたのフィールドにいるユニット数より多い場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それの基本BPを+2000する。
  // あなたのユニットに【秩序の盾】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) => unit.owner === owner && !unit.leaving;
    if (!isOutnumbered(self) || !EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'レイクエイド', '基本BP+2000\n味方全体に【秩序の盾】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '基本BPを+2000するユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'レイクエイド',
      condition: () => isOutnumbered(self),
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.keyword(stack, self, unit, '秩序の盾', { source });
      },
    });
  },
};
