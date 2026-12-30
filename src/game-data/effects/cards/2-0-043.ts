import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-043 竜魔人ドラゴニュート
export const effects: CardEffects = {
  // ■魔炎弾
  // <span class="font_p">［▲3］</span>このユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、対戦相手のユニットからランダムで3体に5000ダメージを与える。あなたの紫ゲージを-3する。
  // このユニットがアタックした時、対戦相手の全てのユニットに2000ダメージを与える。
  // ■竜魔人の覚醒
  // あなたのターン終了時、このユニットの基本BPを+2000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if ((owner.purple ?? 0) < 3 || !owner.opponent.field.length) return;
    await System.show(stack, '魔炎弾', 'ランダムな敵3体に5000ダメージ\n紫ゲージ-3');
    for (const unit of EffectHelper.random(owner.opponent.field, 3))
      Effect.damage(stack, self, unit, 5000);
    await Effect.modifyPurple(stack, self, owner, -3);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.opponent.field.length) return;
    await System.show(stack, '魔炎弾', '敵全体に2000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, self, unit, 2000);
  },

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    await System.show(stack, '竜魔人の覚醒', '基本BP+2000');
    Effect.modifyBP(stack, self, self, 2000, { isBaseBP: true });
  },
};
