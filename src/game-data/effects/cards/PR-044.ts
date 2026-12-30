import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-044 チアマスター
export const effects: CardEffects = {
  // ■コンバットマーチ
  // あなたのターン終了時、対戦相手のユニットを1体選び、それの基本BPを+1000する。そうした場合、あなたのユニットを1体選び、それの基本BPを+1000する。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner) ||
      !EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    )
      return;
    await System.show(stack, 'コンバットマーチ', '敵と味方1体ずつの基本BP+1000');
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '基本BPを+1000する敵ユニットを選択してください'
    );
    Effect.modifyBP(stack, self, opponent, 1000, { isBaseBP: true });
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '基本BPを+1000する味方ユニットを選択してください'
    );
    Effect.modifyBP(stack, self, own, 1000, { isBaseBP: true });
  },
};
