import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-058 捕縛の雷光
export const effects: CardEffects = {
  // ■捕縛の雷光
  // あなたのユニットがフィールドに出た時、対戦相手のフィールドにいる【ウィルス】ユニットを除外する。その後、対戦相手のフィールドにユニットが4体以下の場合、対戦相手のフィールドに＜ウィルス・縛＞を1体【特殊召喚】する。そうした場合、対戦相手の行動済ユニット1体選ぶ。それを対戦相手の手札に戻す。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isVirusInjectable(owner.opponent);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '捕縛の雷光',
      '＜ウィルス・縛＞を特殊召喚\n相手の行動済ユニットを手札に戻す'
    );
    await EffectTemplate.virusInject(stack, owner.opponent, '＜ウィルス・縛＞');
    const filter = (unit: Unit) => !unit.leaving && unit.owner === owner.opponent && !unit.active;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
  },
};
