import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-145 野生のカン
export const effects: CardEffects = {
  // ■野生のカン
  // 対戦相手のユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それの基本BPを+［フィールドに出たユニットのコスト×1000］する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '野生のカン', '味方1体の基本BP+[登場したユニットのコスト×1000]');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '基本BPを上げるユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, target, stack.target.catalog.cost * 1000, {
      isBaseBP: true,
    });
  },
};
