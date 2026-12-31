import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-101 支配者からの招待状
export const effects: CardEffects = {
  // ■支配者からの招待状
  // あなたのターン終了時、対戦相手は自分の捨札のカードを1枚選んで手札に加える。そうした場合、あなたはカードを2枚引く。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.opponent.trash.length > 0 &&
      owner.opponent.hand.length < stack.core.room.rule.player.max.hand
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;

    await System.show(stack, '支配者からの招待状', '相手は捨札から1枚回収\nカードを2枚引く');
    const [card] = await EffectHelper.selectCard(
      stack,
      opponent,
      opponent.trash,
      '手札に加えるカードを選択してください'
    );
    Effect.move(stack, self, card, 'hand');
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
