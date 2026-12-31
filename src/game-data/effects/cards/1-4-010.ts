import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-010 ジェスタークロー
export const effects: CardEffects = {
  // ■トリガーリターン
  // このユニットがフィールドに出た時、対戦相手は自分のトリガーゾーンを公開する。あなたはその中からカードを1枚選び、それを手札に戻す。（手札が上限を超える場合、捨札に送られる。）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.opponent.trigger.length) return;
    await System.show(stack, 'トリガーリターン', '相手のトリガーゾーンを公開\n1枚選んで手札に戻す');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.opponent.trigger,
      '手札に戻すカードを選択してください'
    );
    Effect.bounce(stack, self, card, 'hand');
  },
};
