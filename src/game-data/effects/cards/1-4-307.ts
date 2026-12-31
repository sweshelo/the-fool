import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-307 マンドレイク
export const effects: CardEffects = {
  // ■譫妄の叫び
  // あなたがプレイヤーアタックを受けるたび、あなたはトリガーカードを1枚引く。
  // ■譫妄の断末魔
  // このユニットが破壊された時、あなたの捨札にある消滅しているカードを1枚選ぶ。それを手札に加える。
  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    if (stack.target !== owner) return;

    await System.show(stack, '譫妄の叫び', 'トリガーカードを1枚引く');
    EffectTemplate.reinforcements(stack, owner, { type: ['trigger'] });
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.delete.length || owner.hand.length >= stack.core.room.rule.player.max.hand) return;

    await System.show(stack, '譫妄の断末魔', '消滅したカードを1枚回収');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.delete,
      '手札に加えるカードを選択してください'
    );
    Effect.move(stack, self, card, 'hand');
  },
};
