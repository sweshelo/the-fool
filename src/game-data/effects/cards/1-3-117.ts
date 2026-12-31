import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-117 アステロイドガール
export const effects: CardEffects = {
  // ■ヒトデ・オン・ステージ
  // このユニットがオーバークロックした時、あなたのユニットを2体まで選ぶ。それらの基本BPを+2000し、【不屈】を与える。
  onOverclockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'owns', owner)) return;

    await System.show(stack, 'ヒトデ・オン・ステージ', '2体まで基本BP+2000\n【不屈】を付与');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '基本BPを上げるユニットを選択してください',
      2
    );
    for (const target of targets) {
      Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
      Effect.keyword(stack, self, target, '不屈');
    }
  },
};
