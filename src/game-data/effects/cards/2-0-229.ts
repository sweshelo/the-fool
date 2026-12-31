import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-229 老獪な一撃
export const effects: CardEffects = {
  // ■老獪な一撃
  // あなたのユニットが戦闘した時、対戦相手のユニットを2体まで選ぶ。それの基本BPを-2000する。
  checkBattle: stack =>
    EffectHelper.battleUnits(stack) !== undefined &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '老獪な一撃', '2体まで基本BP-2000');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選択してください',
      2
    );
    for (const target of targets) Effect.modifyBP(stack, self, target, -2000, { isBaseBP: true });
  },
};
