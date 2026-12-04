import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■風より速く！
  // このユニットがフィールドに出た時、あなたは手札を全てデッキに戻す。そうした場合、デッキに戻した枚数と同じだけあなたはカードを引く。
  onDriveSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const hand = [...owner.hand];
    if (hand.length === 0) return;

    await System.show(stack, '風より速く！', '手札を全てデッキに戻す\n戻した枚数カードを引く');
    hand.forEach(card => Effect.move(stack, self, card, 'deck'));
    owner.deck.splice(0, owner.deck.length, ...EffectHelper.shuffle(owner.deck));
    EffectHelper.repeat(hand.length, () => EffectTemplate.draw(owner, stack.core));
  },

  // ■アクセルストーム
  // 対戦相手の効果によってあなたのユニットがダメージを受けた時、ターン終了時まであなたの全てのユニットのBPを+5000する。
  onDamage: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.option?.type !== 'damage' ||
      stack.option.cause !== 'effect' ||
      !(stack.source instanceof Card) ||
      stack.source.owner.id !== owner.opponent.id ||
      !(stack.target instanceof Unit) ||
      stack.target.owner.id !== owner.id
    )
      return;

    await System.show(stack, 'アクセルストーム', '味方全体のBP+5000');
    owner.field.forEach(unit =>
      Effect.modifyBP(stack, self, unit, 5000, { event: 'turnEnd', count: 1 })
    );
  },
};
