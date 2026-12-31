import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-124 ランブルアリゲーター
export const effects: CardEffects = {
  // 【貫通】
  // 【固着】
  // 【破壊効果耐性】
  // ■暴食
  // <span class="font_p">［▲1］</span>あなたのターン開始時、あなたの紫ゲージが1以上の場合、あなたの紫ゲージを-2する。
  // ■枯渇した貢物
  // <span class="font_p">［▼2］</span>あなたのターン終了時、あなたの紫ゲージが2以下の場合、このユニットを破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(
      stack,
      '貫通＆固着＆破壊効果耐性',
      'ブロックを貫通してプレイヤーにダメージを与える\n手札に戻らない\n対戦相手の効果によって破壊されない'
    );
    Effect.keyword(stack, self, self, '貫通');
    Effect.keyword(stack, self, self, '固着');
    Effect.keyword(stack, self, self, '破壊効果耐性');
  },

  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || (owner.purple ?? 0) < 1) return;
    await System.show(stack, '暴食', '紫ゲージ-2');
    await Effect.modifyPurple(stack, self, owner, -2);
  },

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || (owner.purple ?? 0) > 2) return;
    await System.show(stack, '枯渇した貢物', '自身を破壊');
    Effect.break(stack, self, self);
  },
};
