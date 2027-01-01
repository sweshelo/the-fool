import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const onField = (unit: Unit) => !unit.leaving;

export const effects: CardEffects = {
  isBootable: (core, self) => EffectHelper.isUnitSelectable(core, onField, self.owner, 2),

  async onBootSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    if (!EffectHelper.isUnitSelectable(stack.core, onField, self.owner, 2)) return;
    await System.show(stack, '起動・コンバットエクスチェンジャー', '2体のBPを入れ替え');
    const [first, second] = await EffectHelper.pickUnit(
      stack,
      self.owner,
      onField,
      'BPを入れ替えるユニットを選択してください',
      2
    );
    if (!second) return;
    // 交換前の現在BPを、相手の基本BPに設定する。
    const firstBP = first.currentBP;
    const secondBP = second.currentBP;
    Effect.modifyBP(stack, self, first, secondBP - first.bp, { isBaseBP: true });
    Effect.modifyBP(stack, self, second, firstBP - second.bp, { isBaseBP: true });
  },
};
