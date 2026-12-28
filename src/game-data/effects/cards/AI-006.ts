import { Color } from '@/submodule/suit/constant/color';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-006 朱雀隊長ヒバナ
// ■点火よーい！
// このユニットがフィールドに出た時、あなたのデッキから赤属性のインターセプトカードをランダムで1枚あなたのトリガーゾーンにセットする。
// ■追い打ち三連星
// あなたのインターセプトカードが発動した時、対戦相手のユニットからランダムで1体に［発動したカードのレベル×1000］ダメージを与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(
      owner.deck.filter(
        card => card.catalog.type === 'intercept' && card.catalog.color === Color.RED
      )
    );
    if (!card || owner.trigger.length >= stack.core.room.rule.player.max.trigger) return;
    await System.show(
      stack,
      '点火よーい！',
      '赤属性のインターセプトカードをトリガーゾーンにセット'
    );
    Effect.move(stack, self, card, 'trigger');
  },
  onIntercept: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (stack.source !== owner || stack.option?.type !== 'lv' || !opponent.field.length) return;
    const amount = stack.option.value * 1000;
    await System.show(stack, '追い打ち三連星', '[発動したカードのレベル×1000]ダメージ');
    EffectHelper.random(opponent.field).forEach(unit => Effect.damage(stack, self, unit, amount));
  },
};
