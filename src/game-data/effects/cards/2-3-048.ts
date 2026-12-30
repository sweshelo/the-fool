import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-048 絶対防衛戦線
export const effects: CardEffects = {
  // ■絶対防衛戦線
  // <span class="font_p">［▲1］</span>あなたのユニットがブロックした時、あなたの紫ゲージが1以上の場合、ターン終了時までそのユニットのBPを+［あなたの紫ゲージの数×2000］する。
  checkBlock: stack =>
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present' &&
    stack.target.owner === stack.processing.owner &&
    (stack.processing.owner.purple ?? 0) >= 1,
  onBlock: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '絶対防衛戦線', 'BP+[紫ゲージ×2000]');
    Effect.modifyBP(
      stack,
      stack.processing,
      stack.target,
      (stack.processing.owner.purple ?? 0) * 2000,
      {
        event: 'turnEnd',
        count: 1,
      }
    );
  },
};
