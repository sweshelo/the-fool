import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-010 不知火伍式
export const effects: CardEffects = {
  // ■地獄剣
  // このユニットがアタックした時、あなたは手札を1枚選んで捨てる。そうした場合、ターン終了時までこのユニットのBPを+4000する。
  // ■トリガーロスト
  // このユニットがプレイヤーアタックに成功した時、対戦相手のトリガーゾーンにあるカードを2枚までランダムで破壊する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.hand.length) return;

    await System.show(stack, '地獄剣', '手札を1枚捨てる\nBP+4000');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください'
    );
    Effect.handes(stack, self, card);
    Effect.modifyBP(stack, self, self, 4000, { event: 'turnEnd', count: 1 });
  },

  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const cards = EffectHelper.random(owner.opponent.trigger, 2);
    if (!cards.length) return;

    await System.show(stack, 'トリガーロスト', 'トリガーゾーンのカードを2枚まで破壊');
    cards.forEach(card => Effect.break(stack, self, card));
  },
};
