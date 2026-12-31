import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-033 幸せの形
export const effects: CardEffects = {
  // ■幸せの形
  // あなたのターン終了時、あなたの捨札にある消滅しているカードから4枚までランダムであなたのトリガーゾーンにカードをセットする。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.delete.length > 0;
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '幸せの形', '消滅したカードを4枚までセット');
    const count = Math.min(4, stack.core.room.rule.player.max.trigger - owner.trigger.length);
    for (const card of EffectHelper.random(owner.delete, count))
      Effect.move(stack, self, card, 'trigger');
  },
};
