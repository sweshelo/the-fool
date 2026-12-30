import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-125 クシタマノミコト
export const effects: CardEffects = {
  // ■豊作祈願
  // このユニットがフィールドに出た時、あなたの紫ゲージを+1する。お互いのプレイヤーはトリガーゾーンにあるカードを1枚ランダムで破壊する。この効果によってあなたのトリガーゾーンにあるカードを破壊した場合、あなたは紫ゲージを追加で+1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(
      stack,
      '豊作祈願',
      '紫ゲージ+1\nお互いのトリガーゾーンのカードをランダムで1枚破壊\n自分のカードを破壊した場合さらに紫ゲージ+1'
    );
    await Effect.modifyPurple(stack, self, owner, 1);
    const [own] = EffectHelper.random(owner.trigger);
    const [opponent] = EffectHelper.random(owner.opponent.trigger);
    if (own) Effect.break(stack, self, own);
    if (opponent) Effect.break(stack, self, opponent);
    if (own && owner.trash.includes(own)) await Effect.modifyPurple(stack, self, owner, 1);
  },
};
