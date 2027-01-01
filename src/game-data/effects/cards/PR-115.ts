import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-115 カメレオンアーマー
export const effects: CardEffects = {
  // ■カメレオンアーマー
  // 対戦相手のユニットがフィールドに出た時、あなたのユニットを1体選ぶ。
  // そのユニットの基本BPをフィールドに出たユニットと同じBPになるように増減させる。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(
      stack,
      'カメレオンアーマー',
      '基本BPをフィールドに出たユニットのBPと同じにする'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      stack.processing.owner,
      'owns',
      '基本BPを変更するユニットを選択してください'
    );
    Effect.modifyBP(stack, stack.processing, target, stack.target.currentBP - target.bp, {
      isBaseBP: true,
    });
  },
};
