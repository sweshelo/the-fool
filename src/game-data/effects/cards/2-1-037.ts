import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-037 ラストチャンス
export const effects: CardEffects = {
  // ■ラストチャンス
  // 対戦相手のユニットがアタックした時、あなたのライフが2以上の場合、あなたは1ライフダメージを受ける。アタックしたユニットに6000ダメージを与える。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  // 対戦相手のユニットがアタックした時、あなたのライフが1の場合、アタックしたユニットに10000ダメージを与える。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    if (owner.life.current === 1) {
      await System.show(stack, 'ラストチャンス', 'アタックしたユニットに10000ダメージ');
      Effect.damage(stack, stack.processing, stack.target, 10000);
    } else {
      await System.show(
        stack,
        'ラストチャンス',
        '1ライフダメージ\nアタックしたユニットに6000ダメージ'
      );
      Effect.modifyLife(stack, stack.processing, owner, -1);
      Effect.damage(stack, stack.processing, stack.target, 6000);
    }
  },
};
