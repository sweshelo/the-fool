import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-266 換羽期
export const effects: CardEffects = {
  // ■換羽期
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのユニットがプレイヤーアタックに成功した時、それに【不屈】を与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    stack.source instanceof Unit &&
    EffectHelper.presence(stack, stack.source) === 'present',
  onPlayerAttack: async (stack: StackWithCard) => {
    if (!(stack.source instanceof Unit)) return;
    await System.show(stack, '換羽期', '【不屈】を与える');
    Effect.keyword(stack, stack.processing, stack.source, '不屈');
  },
};
