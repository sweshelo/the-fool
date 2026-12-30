import { EffectHelper } from '@/game-data/effects/engine/helper';
import type { CardEffects, StackWithCard } from '../schema/types';
import { System } from '@/game-data/effects/engine/system';
import { Effect } from '@/game-data/effects/engine/effect';

// 2-3-123 ケルベロスHi↑
export const effects: CardEffects = {
  // ■マジ噛み出血大サービス
  // このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それの基本BPを-［あなたのフィールドの【獣】の数×500］する。
  onAttackSelf: async (stack: StackWithCard) => {
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner)) return;
    await System.show(stack, 'マジ噛み出血大サービス', '基本BP-[【獣】×500]');
    const [target] = await EffectHelper.pickUnit(
      stack,
      stack.processing.owner,
      'opponents',
      '基本BPを下げるユニットを選択してください'
    );
    Effect.modifyBP(
      stack,
      stack.processing,
      target,
      stack.processing.owner.field.filter(unit => unit.catalog.species?.includes('獣')).length *
        -500,
      { isBaseBP: true }
    );
  },
  // ■テンアゲ↑↑
  // 対戦相手のターン開始時、あなたの【獣】ユニットからランダムで2体の基本BPを+1000する。
  onTurnStart: async (stack: StackWithCard) => {
    if (stack.processing.owner.id === stack.source.id) return;
    await System.show(stack, 'テンアゲ↑↑', 'ランダムで2体の基本BP+1000');
    EffectHelper.random(
      stack.processing.owner.field.filter(unit => unit.catalog.species?.includes('獣')),
      2
    ).forEach(unit => Effect.modifyBP(stack, stack.processing, unit, 1000, { isBaseBP: true }));
  },
};
