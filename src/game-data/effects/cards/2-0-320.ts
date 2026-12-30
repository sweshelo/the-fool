import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-320 アイラ・ブラン
export const effects: CardEffects = {
  // ■あ～そぼっ♪
  // このユニットがアタックした時、あなたのフィールドに【天使】ユニットが3体以上いる場合、あなたのCPを+1し、あなたのユニットを1体選ぶ。それの基本BPを+3000する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.filter(unit => unit.catalog.species?.includes('天使')).length < 3) return;
    await System.show(stack, 'あ～そぼっ♪', 'CP+1\n味方1体の基本BP+3000');
    Effect.modifyCP(stack, self, owner, 1);
    if (!EffectHelper.isUnitSelectable(stack.core, 'owns', owner)) return;
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '基本BPを+3000するユニットを選択してください'
    );

    Effect.modifyBP(stack, self, target, 3000, { isBaseBP: true });
  },
};
