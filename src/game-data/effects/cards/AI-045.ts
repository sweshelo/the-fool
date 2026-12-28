import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System, EffectTemplate } from '..';

// AI-045 闇市の両替商
// ■起動・宵越しの銭
// あなたの手札からインターセプトカードを1枚選んで捨てる。そうした場合、あなたの紫ゲージを+［捨てたカードのレベル×1］する。
// ■釣り銭は要らない
// あなたの紫ゲージが減少した時、あなたはカードを1枚引く。ターン終了時までこのユニットに【沈黙】を与える。
export const effects: CardEffects = {
  isBootable: (_core, self) => self.owner.hand.some(card => card.catalog.type === 'intercept'),
  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '起動・宵越しの銭',
      '手札のインターセプトカードを1枚捨てる\n紫ゲージ+[捨てたカードのレベル×1]'
    );
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand.filter(card => card.catalog.type === 'intercept'),
      '捨てるインターセプトカードを選んでください。'
    );
    const level = card.lv;
    Effect.handes(stack, self, card);
    await Effect.modifyPurple(stack, self, owner, level);
  },
  onModifyPurple: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner || stack.option?.type !== 'purple' || stack.option.value >= 0)
      return;
    await EffectHelper.combine(stack, [
      {
        title: '釣り銭は要らない',
        description: 'カードを1枚引く',
        effect: () => EffectTemplate.draw(owner, stack.core),
      },
      {
        title: '釣り銭は要らない',
        description: 'ターン終了時まで自身に【沈黙】を付与',
        effect: () => Effect.keyword(stack, self, self, '沈黙', { event: 'turnEnd', count: 1 }),
      },
    ]);
  },
};
