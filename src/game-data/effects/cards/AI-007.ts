import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-007 鍛炎神ヴァルカン
// ■星を鋳る炉
// このユニットがフィールドに出た時、あなたのトリガーゾーンにあるカードを1枚選んで破壊する。そうした場合、破壊したカードの種類によって以下の効果が発動する。
// 【ユニット】対戦相手のユニットを1体選ぶ。それに8000ダメージを与える。
// 【トリガー】対戦相手の全てのユニットに4000ダメージを与える。
// 【インターセプト】対戦相手のユニットからランダムで2体に5000ダメージを与える。
// ■一番星のおかわり
// このユニットがアタックした時、あなたの捨札にある赤属性のカードを1枚選ぶ。それをあなたのトリガーゾーンにセットする。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!owner.trigger.length) return;
    await System.show(stack, '星を鋳る炉', '破壊した伏せ札の種類に応じてダメージ');
    const [card] = await EffectHelper.selectCard(stack, owner, owner.trigger, '破壊するカード');
    Effect.break(stack, self, card);
    if (card instanceof Unit) {
      if (!selectable(stack, 'opponents')) return;
      const [unit] = await EffectHelper.pickUnit(stack, owner, 'opponents', '8000ダメージ');
      Effect.damage(stack, self, unit, 8000);
    } else if (card.catalog.type === 'trigger') {
      opponent.field.forEach(unit => Effect.damage(stack, self, unit, 4000));
    } else {
      EffectHelper.random(opponent.field, 2).forEach(unit =>
        Effect.damage(stack, self, unit, 5000)
      );
    }
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const cards = owner.trash.filter(card => card.catalog.color === 1);
    if (!cards.length || owner.trigger.length >= stack.core.room.rule.player.max.trigger) return;
    await System.show(stack, '一番星のおかわり', '捨札の赤属性カードをセット');
    const [card] = await EffectHelper.selectCard(stack, owner, cards, 'セットするカード');
    Effect.move(stack, self, card, 'trigger');
  },
};
