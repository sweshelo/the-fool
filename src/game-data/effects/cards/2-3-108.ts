import { type Unit, Trigger } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-108 怪盗少女スチールなっくる
export const effects: CardEffects = {
  // ■選略・ミッションこんぷりーと
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手のトリガーゾーンにあるカードをランダムで1枚作成し、あなたのトリガーゾーンにセットする。そのカードを対戦相手の手札に戻す。
  // ②：あなたのデッキから1枚ランダムであなたのトリガーゾーンにトリガーカードをセットする。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.trigger.length >= stack.core.room.rule.player.max.trigger) return;

    const choice = await EffectHelper.choice(stack, owner, '選略・ミッションこんぷりーと', [
      {
        id: '1',
        description: '相手のトリガーゾーンから1枚作成してセット\n元のカードを手札に戻す',
        condition: owner.opponent.trigger.length > 0,
      },
      {
        id: '2',
        description: 'デッキからトリガーカードを1枚セット',
        condition: owner.deck.some(card => card instanceof Trigger),
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '選略・ミッションこんぷりーと',
          '相手のトリガーゾーンから1枚作成してセット\n元のカードを手札に戻す'
        );
        const [card] = EffectHelper.random(owner.opponent.trigger);
        if (card && Effect.make(stack, owner, card, 'trigger'))
          Effect.bounce(stack, self, card, 'hand');
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・ミッションこんぷりーと',
          'デッキからトリガーカードを1枚セット'
        );
        const [card] = EffectHelper.random(owner.deck.filter(card => card instanceof Trigger));
        if (card) Effect.move(stack, self, card, 'trigger');
        break;
      }
    }
  },
};
