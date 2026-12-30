import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-042 ドラゴンゾンビ
export const effects: CardEffects = {
  // 【不滅】
  // ■腐敗
  // あなたのターン終了時、このユニットの基本BPを-1000する。
  // ■不滅の守護竜
  // このユニットがブロックした時、このユニットの行動権を消費する。
  // ■飽食の腐敗竜
  // 対戦相手のターン終了時、あなたのユニットを1体選択しそれを破壊する。そうした場合、相手ユニットを1体選択し、それを破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '不滅', '【不滅】を得る');
    Effect.keyword(stack, self, self, '不滅');
  },

  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '不滅の守護竜', '行動権を消費');
    Effect.activate(stack, self, self, false);
  },

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    if (stack.source === owner) {
      await System.show(stack, '腐敗', '基本BP-1000');
      Effect.modifyBP(stack, self, self, -1000, { isBaseBP: true });
      return;
    }
    if (
      !EffectHelper.isUnitSelectable(stack.core, 'owns', owner) ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;
    await System.show(stack, '飽食の腐敗竜', '味方1体を破壊\n敵1体を破壊');
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '破壊する味方ユニットを選択してください'
    );

    Effect.break(stack, self, own);
    const [opponent] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '破壊する敵ユニットを選択してください'
    );

    Effect.break(stack, self, opponent);
  },
};
