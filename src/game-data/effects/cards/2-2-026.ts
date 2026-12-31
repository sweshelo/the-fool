import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-026 闇獅子オリアス
export const effects: CardEffects = {
  // ■選略・さばんなはんまー！
  // あなたのターン終了時、以下の効果から1つを選び発動する。
  // ①：<span class="font_p">［▲1］</span>あなたの紫ゲージが1以上の場合、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。あなたの紫ゲージを-1する。
  // ②：<span class="font_p">［▲1］</span>あなたの紫ゲージが1以上の場合、対戦相手のユニットを1体選ぶ。それに5000ダメージを与える。あなたの紫ゲージを-1する。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || (owner.purple ?? 0) < 1) return;

    const choice = await EffectHelper.choice(stack, owner, '選略・さばんなはんまー！', [
      {
        id: '1',
        description: '相手のトリガーゾーンを1枚破壊\n紫ゲージ-1',
        condition: owner.opponent.trigger.length > 0,
      },
      {
        id: '2',
        description: '相手ユニットに5000ダメージ\n紫ゲージ-1',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '選略・さばんなはんまー！',
          '相手のトリガーゾーンを1枚破壊\n紫ゲージ-1'
        );
        const [card] = EffectHelper.random(owner.opponent.trigger);
        if (card) Effect.break(stack, self, card);
        await Effect.modifyPurple(stack, self, owner, -1);
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・さばんなはんまー！',
          '相手ユニットに5000ダメージ\n紫ゲージ-1'
        );
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          'ダメージを与えるユニットを選択してください'
        );
        Effect.damage(stack, self, target, 5000);
        await Effect.modifyPurple(stack, self, owner, -1);
        break;
      }
    }
  },
};
