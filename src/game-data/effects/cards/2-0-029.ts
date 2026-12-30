import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-029 ブレイクハウンド
export const effects: CardEffects = {
  // ■トリガーロスト
  // <span class="font_p">［▲1］</span>このユニットがフィールドに出た時、あなたの紫ゲージが1以上の場合、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // ■腐界に響く雄叫び
  // このユニットが戦闘に勝利した時、あなたの紫ゲージを+1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 1) return;
    const [target] = EffectHelper.random(owner.opponent.trigger);
    if (!target) return;
    await System.show(stack, 'トリガーロスト', '相手のトリガーゾーンのカードをランダムで1枚破壊');
    Effect.break(stack, self, target);
  },

  onWinSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '腐界に響く雄叫び', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
