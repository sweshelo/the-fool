import { System } from '../../engine/system';
import { EffectHelper } from '../../engine/helper';
import { Effect } from '../../engine/effect';
import type { CardEffects, StackWithCard } from '../../schema/types';

export const effects: CardEffects = {
  canUseJoker: (player, core) => {
    return player.trash.length > 0 && player.hand.length < core.room.rule.player.max.hand;
  },

  onJokerSelf: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;

    if (owner.trash.length === 0) return;

    await System.show(stack, '冥札再臨', '捨札から1枚回収');

    // 捨札にあるカードを1枚選んで手札に加える
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trash,
      '手札に加えるカードを選択してください'
    );

    // 手札に加える
    Effect.move(stack, stack.processing, card, 'hand');
  },
};
