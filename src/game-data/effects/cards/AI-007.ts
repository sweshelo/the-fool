import { Color } from '@/submodule/suit/constant/color';
import type { CardEffects, StackWithCard } from '../schema/types';
import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-007 鍛炎神ヴァルカン
// ■星を鋳る炉
// このユニットがフィールドに出た時、あなたのトリガーゾーンにあるカードを1枚選んで破壊する。そうした場合、破壊したカードの種類によって以下の効果が発動する。
// 【ユニット】対戦相手のユニットを1体選ぶ。それに8000ダメージを与える。
// 【トリガー】対戦相手の全てのユニットに4000ダメージを与える。
// 【インターセプト】対戦相手のユニットからランダムで2体に5000ダメージを与える。
// ■一番星のおかわり
// このユニットがアタックした時、あなたの捨札にある赤属性のカードを1枚選ぶ。それをあなたのトリガーゾーンにセットする。
// ■灼熱の鉄槌
// ターン終了時、対戦相手の【氷結】を持つユニットを1体選ぶ。それを破壊する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!owner.trigger.length) return;
    await System.show(stack, '星を鋳る炉', 'トリガーゾーンのカードを1枚破壊');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.trigger,
      '破壊するカードを選んでください。'
    );
    Effect.break(stack, self, card);
    if (!opponent.field.length) return;
    switch (card.catalog.type) {
      case 'unit':
      case 'advanced_unit': {
        if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
        await System.show(stack, '星を鋳る炉', '8000ダメージ');
        const [unit] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          '8000ダメージを与えるユニットを選んでください。'
        );
        Effect.damage(stack, self, unit, 8000);
        break;
      }
      case 'trigger':
        await System.show(stack, '星を鋳る炉', '敵全体に4000ダメージ');
        opponent.field.forEach(unit => Effect.damage(stack, self, unit, 4000));
        break;
      case 'intercept':
        await System.show(stack, '星を鋳る炉', 'ランダムで2体に5000ダメージ');
        EffectHelper.random(opponent.field, 2).forEach(unit =>
          Effect.damage(stack, self, unit, 5000)
        );
        break;
    }
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const cards = owner.trash.filter(card => card.catalog.color === Color.RED);
    if (!cards.length || owner.trigger.length >= stack.core.room.rule.player.max.trigger) return;
    await System.show(stack, '一番星のおかわり', '捨札の赤属性カードをトリガーゾーンにセット');
    const [card] = await EffectHelper.selectCard(
      stack,
      owner,
      cards,
      'セットするカードを選んでください。'
    );
    Effect.move(stack, self, card, 'trigger');
  },
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const frozen = (unit: Unit) => unit.owner === owner.opponent && unit.hasKeyword('氷結');
    if (!EffectHelper.isUnitSelectable(stack.core, frozen, owner)) return;
    await System.show(stack, '灼熱の鉄槌', '【氷結】を持つ敵ユニットを1体破壊');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      frozen,
      '破壊する【氷結】を持つユニットを選んでください。'
    );
    Effect.break(stack, self, unit);
  },
};
