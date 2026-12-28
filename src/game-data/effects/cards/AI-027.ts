import { Color } from '@/submodule/suit/constant/color';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';

// AI-027 氷劇の女王スカディ
// ■氷の大舞台
// 全てのユニットに【氷結】を与える。
// ■開幕・パ・ド・ドゥ
// このユニットがフィールドに出た時、あなたのフィールドにユニットが4体以下の場合、あなたの捨札にある進化ユニット以外のコスト3以下の青属性のユニットカードを1枚選ぶ。それを【特殊召喚】する。
// ■終幕・硝子の喝采
// このユニットがアタックした時、あなたのユニットを1体選んで破壊する。そうした場合、対戦相手のユニットを1体選ぶ。それを破壊する。
// ■雪解けの刻
// あなたのターン終了時、このユニットの基本BPを-2000する。
export const effects: CardEffects = {
  fieldEffect: (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['both'],
      effectCode: '氷の大舞台',
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.keyword(stack, self, unit, '氷結', { source });
      },
    });
  },
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const cards = owner.trash.filter(
      (card): card is Unit =>
        EffectHelper.isUnit(card, true) &&
        card.catalog.color === Color.BLUE &&
        card.catalog.cost <= 3
    );
    if (owner.field.length > 4 || !cards.length) return;
    await System.show(
      stack,
      '開幕・パ・ド・ドゥ',
      '捨札からコスト3以下の青属性ユニットを【特殊召喚】'
    );
    const [unit] = await EffectHelper.selectCard(
      stack,
      owner,
      cards,
      '【特殊召喚】するユニットを選んでください。'
    );
    await Effect.summon(stack, self, unit);
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'owns', owner)) return;
    let destroyed = false;
    await EffectHelper.combine(stack, [
      {
        title: '終幕・硝子の喝采',
        description: '味方を1体破壊',
        effect: async () => {
          const [ally] = await EffectHelper.pickUnit(
            stack,
            owner,
            'owns',
            '破壊するあなたのユニットを選んでください。'
          );
          Effect.break(stack, self, ally);
          destroyed = ally.leaving?.destination === 'trash';
        },
      },
      {
        title: '終幕・硝子の喝采',
        description: '敵ユニットを1体破壊',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          if (!destroyed) return;
          const [enemy] = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            '破壊する相手のユニットを選んでください。'
          );
          Effect.break(stack, self, enemy);
        },
      },
    ]);
  },
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    await System.show(stack, '雪解けの刻', '基本BP-2000');
    Effect.modifyBP(stack, self, self, -2000, { isBaseBP: true });
  },
};
