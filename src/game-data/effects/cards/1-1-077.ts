import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-077 陽炎弐式
export const effects: CardEffects = {
  // ■極楽剣
  // このユニットがブロックした時、あなたは手札を2枚選んで捨てる。そうした場合、戦闘中の相手ユニットを対戦相手の手札に戻す。
  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      owner.hand.length < 2 ||
      !(stack.source instanceof Unit) ||
      EffectHelper.presence(stack, stack.source) !== 'present'
    )
      return;

    await System.show(stack, '極楽剣', '手札を2枚捨てる\n戦闘中の相手を手札に戻す');
    const cards = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください',
      2
    );
    if (cards.length !== 2) return;
    cards.forEach(card => Effect.handes(stack, self, card));
    Effect.bounce(stack, self, stack.source, 'hand');
  },
};
