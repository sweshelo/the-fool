import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const setCard = (stack: StackWithCard<Unit>) => {
  const self = stack.processing;
  const owner = self.owner;
  if (owner.trigger.length >= stack.core.room.rule.player.max.trigger) return;
  const [card] = EffectHelper.random(owner.deck);
  if (card) Effect.move(stack, self, card, 'trigger');
};

// 2-1-105 魔界王子マモン
export const effects: CardEffects = {
  // ■選略・煉炎の貴公子
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手の全てのユニットに［あなたの【悪魔】×2000］ダメージを与える。
  // ②：対戦相手のトリガーゾーンにあるカードを2枚までランダムで破壊し、あなたのデッキから1枚ランダムであなたのトリガーゾーンにカードをセットする。
  // あなたのターン終了時、あなたのデッキから1枚ランダムであなたのトリガーゾーンにカードをセットする。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const damage = owner.field.filter(unit => unit.catalog.species?.includes('悪魔')).length * 2000;

    const choice = await EffectHelper.choice(stack, owner, '選略・煉炎の貴公子', [
      {
        id: '1',
        description: '相手全体に【悪魔】×2000ダメージ',
        condition: owner.opponent.field.some(unit => !unit.leaving) && damage > 0,
      },
      {
        id: '2',
        description: '相手のトリガーゾーンを2枚まで破壊\nデッキから1枚セット',
        condition:
          owner.opponent.trigger.length > 0 ||
          (owner.trigger.length < stack.core.room.rule.player.max.trigger && owner.deck.length > 0),
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・煉炎の貴公子', `相手全体に${damage}ダメージ`);
        for (const target of owner.opponent.field) Effect.damage(stack, self, target, damage);
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・煉炎の貴公子',
          '相手のトリガーゾーンを2枚まで破壊\nデッキから1枚セット'
        );
        for (const card of EffectHelper.random(owner.opponent.trigger, 2))
          Effect.break(stack, self, card);
        setCard(stack);
        break;
      }
    }
  },

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    if (
      stack.source !== owner ||
      !owner.deck.length ||
      owner.trigger.length >= stack.core.room.rule.player.max.trigger
    )
      return;

    await System.show(stack, '選略・煉炎の貴公子', 'デッキから1枚セット');
    setCard(stack);
  },
};
