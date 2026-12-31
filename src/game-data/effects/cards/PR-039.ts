import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-039 反攻の鷹使い
export const effects: CardEffects = {
  // ■反攻の鷹使い
  // あなたがプレイヤーアタックを受けた時、あなたのライフが3以下の場合、対戦相手は自分の手札を公開する。あなたはその中からカードを1枚選び、それを破壊する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return stack.target === owner && owner.life.current <= 3 && owner.opponent.hand.length > 0;
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '反攻の鷹使い', '相手の手札を公開\n1枚選んで破壊');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.opponent.hand,
      '破壊するカードを選択してください'
    );
    Effect.break(stack, self, card);
  },
};
