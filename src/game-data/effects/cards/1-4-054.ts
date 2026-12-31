import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-054 フェイタルスラッシュ
export const effects: CardEffects = {
  // ■フェイタルスラッシュ
  // あなたのユニットがオーバークロックした時、対戦相手に1ライフダメージを与える。
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のトリガーゾーンにあるカードを全て破壊する。
  checkOverclock: stack =>
    stack.target instanceof Unit && stack.target.owner === stack.processing.owner,
  onOverclock: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'フェイタルスラッシュ', '相手に1ライフダメージ');
    Effect.modifyLife(stack, self, owner.opponent, -1);
  },

  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return stack.target === owner.opponent && owner.opponent.trigger.length > 0;
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'フェイタルスラッシュ', '相手のトリガーゾーンを全て破壊');
    for (const card of owner.opponent.trigger) Effect.break(stack, self, card);
  },
};
