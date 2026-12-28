import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';

// AI-047 血糸公妃カーミラ
// ■緋色の招待状
// このユニットがフィールドに出た時、対戦相手のユニットを2体まで選ぶ。それらに【呪傷】を与え、3000ダメージを与える。あなたの紫ゲージを+1する。
// ■真夜中の抜糸
// 対戦相手のターン終了時、あなたの紫ゲージが2以上の場合、ダメージを受けている対戦相手のユニットを1体選ぶ。それに、そのユニットが受けているダメージと同じダメージを与える。
// ■闇夜に消ゆ
// あなたのフィールドにユニットが3体以上いる場合、このユニットに【加護】と【隠密】を与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await EffectHelper.combine(stack, [
      {
        title: '緋色の招待状',
        description: '敵ユニット2体までに【呪傷】を付与\n3000ダメージ',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          const units = await EffectHelper.pickUnit(
            stack,
            stack.processing.owner,
            'opponents',
            '【呪傷】を与えるユニットを選んでください。',
            2
          );
          for (const unit of units) {
            Effect.keyword(stack, self, unit, '呪傷');
            Effect.damage(stack, self, unit, 3000);
          }
        },
      },
      {
        title: '緋色の招待状',
        description: '紫ゲージ+1',
        effect: () => Effect.modifyPurple(stack, self, owner, 1),
      },
    ]);
  },
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const filter = (unit: Unit) => unit.owner === opponent && unit.damageTaken > 0;
    if (
      stack.source !== opponent ||
      (owner.purple ?? 0) < 2 ||
      !EffectHelper.isUnitSelectable(stack.core, filter, owner)
    )
      return;
    await System.show(stack, '真夜中の抜糸', '受けているダメージと同じダメージ');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'ダメージを与えるユニットを選んでください。'
    );
    Effect.damage(stack, self, unit, unit.damageTaken);
  },
  fieldEffect: (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '闇夜に消ゆ',
      condition: () => owner.field.length >= 3,
      effect: (_unit, source) => {
        Effect.keyword(stack, self, self, '加護', { source });
        Effect.keyword(stack, self, self, '隠密', { source });
      },
    });
  },
};
