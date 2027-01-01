import { System } from '@/game-data/effects/engine/system';
import type { CardEffects, StackWithCard } from '../schema/types';
import { EffectHelper } from '@/game-data/effects/engine/helper';
import { Effect } from '@/game-data/effects/engine/effect';

// 2-1-013 雪娘セツカ
export const effects: CardEffects = {
  // ■氷天のおとしもの
  // このユニットがフィールドに出た時、あなたのデッキからカードを1枚選んで捨てる。
  onDriveSelf: async (stack: StackWithCard) => {
    if (stack.processing.owner.deck.length === 0) return;
    await System.show(stack, '氷天のおとしもの', 'デッキから1枚捨てる');
    const [target] = await EffectHelper.selectCard(
      stack,
      stack.processing.owner,
      stack.processing.owner.deck,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, stack.processing, target);
  },

  // ■白雪の調べ
  // このユニットがオーバークロックした時、あなたの捨札にあるカードを1枚選ぶ。それを手札に加える。
  onOverclockSelf: async (stack: StackWithCard) => {
    if (stack.processing.owner.trash.length === 0) return;
    await System.show(stack, '白雪の調べ', '捨札から1枚回収');
    const [target] = await EffectHelper.selectCard(
      stack,
      stack.processing.owner,
      stack.processing.owner.trash,
      '手札に加えるカードを選択してください'
    );
    Effect.move(stack, stack.processing, target, 'hand');
  },
};
