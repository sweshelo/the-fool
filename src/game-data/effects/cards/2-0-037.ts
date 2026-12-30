import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-037 激奏サラスヴァティー
export const effects: CardEffects = {
  // ■激情の音色
  // あなたのターン終了時、あなたの行動権のあるユニットを1体選ぶ。それの基本BPを+1000し、行動権を消費する。そうした場合、あなたの紫ゲージを+1する。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner && unit.active;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '激情の音色', '味方1体の基本BP+1000\n行動権を消費\n紫ゲージ+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '基本BPを上げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, 1000, { isBaseBP: true });
    Effect.activate(stack, self, target, false);
    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
