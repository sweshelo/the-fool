import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-004 花火師カギヤ
// ■起動・玉込め
// あなたの手札を1枚選んで捨てる。そうした場合、［火薬玉のポン太］を1枚作成し、あなたのトリガーゾーンにセットする。
export const effects: CardEffects = {
  isBootable: (core, self) =>
    self.owner.hand.length > 0 && self.owner.trigger.length < core.room.rule.player.max.trigger,
  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '起動・玉込め',
      '手札を1枚捨てる\n[火薬玉のポン太]をトリガーゾーンに作成'
    );
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選んでください。'
    );
    Effect.handes(stack, self, card);
    Effect.make(stack, owner, 'AI-001', 'trigger');
  },
};
