import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-045 滝修行
export const effects: CardEffects = {
  // ■滝修行
  // あなたのユニットがフィールドに出た時、あなたのデッキからカードを［フィールドに出たユニットのコスト×1］枚ランダムで捨てる。そうした場合、あなたは捨札にあるカードから1枚ランダムで手札に加える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      stack.target.catalog.cost > 0 &&
      owner.deck.length > 0
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit)) return;

    await System.show(
      stack,
      '滝修行',
      'デッキから[フィールドに出たユニットのコスト×1]枚捨てる\n捨札から1枚回収'
    );
    for (const card of EffectHelper.random(owner.deck, stack.target.catalog.cost))
      Effect.move(stack, self, card, 'trash');
    const [card] = EffectHelper.random(owner.trash);
    if (card) Effect.move(stack, self, card, 'hand');
  },
};
