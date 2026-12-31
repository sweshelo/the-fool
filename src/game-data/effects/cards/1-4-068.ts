import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-068 神秘の攻具
export const effects: CardEffects = {
  // ■神秘の攻具
  // あなたのユニットがフィールドに出た時、対戦相手のフィールドにいる【ウィルス】ユニットを除外する。その後、対戦相手のフィールドにユニットが4体以下の場合、対戦相手のフィールドに＜ウィルス・攻＞を1体【特殊召喚】する。そうした場合、対戦相手のユニットを1体選ぶ。それの基本BPを-2000する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isVirusInjectable(owner.opponent);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '神秘の攻具', '＜ウィルス・攻＞を特殊召喚\n相手ユニットの基本BP-2000');
    await EffectTemplate.virusInject(stack, owner.opponent, '＜ウィルス・攻＞');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, -2000, { isBaseBP: true });
  },
};
