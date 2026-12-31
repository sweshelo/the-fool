import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 2;

// 1-3-115 シェムハザ
export const effects: CardEffects = {
  // ■堕天使の小夜曲
  // あなたの【天使】ユニットが破壊されるたび、あなたのユニットを1体選ぶ。それの行動権を回復する。
  // ■彷徨える魂の先導者
  // このユニットがアタックした時、【天使】ユニットのカードを1枚ランダムで手札に加える。
  // あなたの効果によって対戦相手が手札を捨てた時、あなたの捨札にある消滅しているカードからコスト2以下のユニットをランダムで1体【特殊召喚】する。
  onBreak: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.target instanceof Unit) ||
      stack.target.owner !== owner ||
      !stack.target.catalog.species?.includes('天使') ||
      !EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    )
      return;

    await System.show(stack, '堕天使の小夜曲', '自ユニットの行動権を回復');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '行動権を回復するユニットを選択してください'
    );
    Effect.activate(stack, self, target, true);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    await System.show(stack, '彷徨える魂の先導者', '【天使】を1枚引く');
    EffectTemplate.reinforcements(stack, owner, { species: '天使' });
  },

  onHandes: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.source instanceof Card) ||
      stack.source.owner !== owner ||
      !(stack.target instanceof Card) ||
      stack.target.owner !== owner.opponent ||
      owner.field.length >= stack.core.room.rule.player.max.field
    )
      return;
    const [target] = EffectHelper.random(owner.delete.filter(canSummon));
    if (!target) return;

    await System.show(stack, '彷徨える魂の先導者', '消滅したコスト2以下のユニットを特殊召喚');
    await Effect.summon(stack, self, target);
  },
};
