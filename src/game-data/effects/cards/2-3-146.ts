import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■トリックルーム
  // 対戦相手のユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それらのBPを入れ替える。（基本BPを現在の対象の表示されているBPにする）
  checkDrive: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner.id === owner.opponent.id &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },

  onDrive: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const opponentUnit = stack.target;
    if (!(opponentUnit instanceof Unit)) return;

    await System.show(stack, 'トリックルーム', 'BPを入れ替える');
    const [ownUnit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      'BPを入れ替えるユニットを選択してください'
    );

    // 入れ替え前の表示BPを保持
    const opponentBP = opponentUnit.currentBP;
    const ownBP = ownUnit.currentBP;

    // 基本BPを相手の表示BPにする
    Effect.modifyBP(stack, self, opponentUnit, ownBP - opponentUnit.bp, { isBaseBP: true });
    Effect.modifyBP(stack, self, ownUnit, opponentBP - ownUnit.bp, { isBaseBP: true });
  },
};
