import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-242 苦渋の選択
export const effects: CardEffects = {
  // ■苦渋の選択
  // あなたのユニットがフィールドに出た時、対戦相手は自分の手札を公開する。あなたはその中からカードを1枚選ぶ。それを破壊する。あなたは自分の手札を公開する。対戦相手はその中からカードを1枚選ぶ。それを破壊する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.some(player => player.hand.length > 0),
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '苦渋の選択', 'お互いに相手の手札を1枚選んで破壊');
    for (const player of [owner, owner.opponent]) {
      if (!player.opponent.hand.length) continue;
      const [card] = await EffectHelper.selectCard(
        stack,
        player,
        player.opponent.hand,
        '破壊するカードを選択してください'
      );
      Effect.break(stack, self, card);
    }
  },
};
