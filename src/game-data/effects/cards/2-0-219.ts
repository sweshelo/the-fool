import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-219 アマゾネス
export const effects: CardEffects = {
  // 【不屈】
  // ■姉御肌
  // <span class="font_p">［▲2］</span>あなたのユニットが戦闘した時、そのユニットが戦闘中の相手ユニットよりBPが低く、あなたの紫ゲージが2以上の場合、戦闘中の相手ユニットを破壊する。あなたの紫ゲージを-2する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '不屈', 'ターン終了時に行動権を回復');
    Effect.keyword(stack, self, self, '不屈');
  },

  onBattle: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle || battle.own.currentBP >= battle.opponent.currentBP || (owner.purple ?? 0) < 2)
      return;
    await System.show(stack, '姉御肌', '戦闘中の相手ユニットを破壊\n紫ゲージ-2');
    Effect.break(stack, self, battle.opponent);
    await Effect.modifyPurple(stack, self, owner, -2);
  },
};
