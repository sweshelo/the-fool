import type { Unit } from '@/package/core/class/card';
import { Parry } from '@/package/core/class/parry';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-330 ロマンビルダー
export const effects: CardEffects = {
  // ■フォースビルド
  // このユニットがフィールドに出た時、あなたの紫ゲージを+2する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, 'フォースビルド', '紫ゲージ+2');
    await Effect.modifyPurple(stack, self, self.owner, 2);
  },

  // ■マッスルウェーブ
  // <span class="font_p">［▲2］</span>このユニットがアタックした時、あなたの紫ゲージが2以上の場合、対戦相手のユニットを1体選ぶ。それを消滅させる。あなたの紫ゲージを-2する。この効果が発動した時、戦闘終了時までお互いのプレイヤーは全ての効果を発動できない。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 2 || !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner))
      return;
    await System.show(
      stack,
      'マッスルウェーブ',
      'ユニットを消滅\n紫ゲージ-2\n全ての効果を発動できない'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, self, target);
    await Effect.modifyPurple(stack, self, owner, -2);
    throw new Parry(self);
  },
};
