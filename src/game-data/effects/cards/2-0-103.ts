import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-103 ブラッディ・マリー
export const effects: CardEffects = {
  // ■紅き契り
  // あなたのターン開始時、あなたのユニットを1体選ぶ。ターン終了時までそれのBPを+2000し、【狂戦士】（このユニットは可能ならば、あなたのターン開始時に強制的にアタックする）を与える。
  // ■最後の最後まで
  // このユニットが破壊された時、対戦相手のユニットを1体選ぶ。それに5000ダメージを与える。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '紅き契り', 'BP+2000\n【狂戦士】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '【狂戦士】を与えるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, 2000, { event: 'turnEnd', count: 1 });
    Effect.keyword(stack, self, target, '狂戦士', { event: 'turnEnd', count: 1 });
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, '最後の最後まで', '5000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '5000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 5000);
  },
};
