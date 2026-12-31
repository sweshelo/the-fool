import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-045 勇王の鎧
export const effects: CardEffects = {
  // ■勇王の鎧
  // 対戦相手のユニットがフィールドに出た時、あなたのユニットを1体選ぶ。そのユニットの基本BPを+2000し、ターン終了時まで【固着】と【秩序の盾】と【セレクトハック】を与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent && EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '勇王の鎧',
      '基本BP+2000\n【固着】【秩序の盾】【セレクトハック】を付与'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '基本BPを上げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
    Effect.keyword(stack, self, target, '固着', { event: 'turnEnd', count: 1 });
    Effect.keyword(stack, self, target, '秩序の盾', { event: 'turnEnd', count: 1 });
    Effect.keyword(stack, self, target, 'セレクトハック', { event: 'turnEnd', count: 1 });
  },
};
