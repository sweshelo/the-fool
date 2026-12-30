import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-023 クイーンターマイト
export const effects: CardEffects = {
  // ■クイーンズ・オーダー
  // 【昆虫】ユニットがフィールドに出た時、それの基本BPを+2000する。
  // 【昆虫】ユニット以外のユニットがフィールドに出た時、それの基本BPを-1000する。
  // ■天まで届け！蟻の思い
  // あなたの【昆虫】ユニットがプレイヤーアタックに成功した時、あなたの紫ゲージを+1する。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit) || EffectHelper.presence(stack, stack.target) !== 'present')
      return;
    const insect = stack.target.catalog.species?.includes('昆虫');
    await System.show(stack, 'クイーンズ・オーダー', insect ? '基本BP+2000' : '基本BP-1000');
    Effect.modifyBP(stack, self, stack.target, insect ? 2000 : -1000, { isBaseBP: true });
  },

  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.target !== owner.opponent ||
      !(stack.source instanceof Unit) ||
      !stack.source.catalog.species?.includes('昆虫')
    )
      return;
    await System.show(stack, '天まで届け！蟻の思い', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
