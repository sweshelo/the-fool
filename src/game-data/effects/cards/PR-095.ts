import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-095 全身凶器
export const effects: CardEffects = {
  // ■全身凶器
  // あなたのユニットがフィールドに出た時、それの基本BPを+3000し、【スピードムーブ】と【防御禁止】を与える。あなたは1ライフダメージ受ける。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(
      stack,
      '全身凶器',
      '基本BP+3000\n【スピードムーブ】と【防御禁止】を与える\n1ライフダメージ'
    );
    Effect.modifyBP(stack, stack.processing, stack.target, 3000, { isBaseBP: true });
    Effect.speedMove(stack, stack.target);
    Effect.keyword(stack, stack.processing, stack.target, '防御禁止');
    Effect.modifyLife(stack, stack.processing, owner, -1);
  },
};
