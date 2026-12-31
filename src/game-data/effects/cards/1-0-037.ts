import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-037 ユーベル・ヘルメス
export const effects: CardEffects = {
  // ■ソウルブレード
  // このユニットがフィールドに出た時、このユニットの基本BPを+5000する。あなたは1ライフダメージを受ける。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  // ■ロスト
  // このユニットが破壊された時、対戦相手は手札を1枚ランダムで捨てる。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ソウルブレード', '基本BP+5000\n1ライフダメージ');
    Effect.modifyBP(stack, self, self, 5000, { isBaseBP: true });
    Effect.modifyLife(stack, self, owner, -1);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.opponent.hand);
    if (!card) return;

    await System.show(stack, 'ロスト', '相手の手札を1枚破壊');
    Effect.handes(stack, self, card);
  },
};
