import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-015 夜明けを運ぶグリフ
// 【無我の境地】
// ■東の空へ
// このユニットがフィールドに出た時、あなたの行動済ユニットを1体選ぶ。それをあなたの手札に戻す。そうした場合、対戦相手の行動済ユニットを1体選ぶ。それを消滅させる。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const ally = (unit: Unit) => unit.owner === owner && !unit.active;
    const enemy = (unit: Unit) => unit.owner === owner.opponent && !unit.active;
    const canBounce = EffectHelper.isUnitSelectable(stack.core, ally, owner);
    let returned = false;
    await EffectHelper.combine(stack, [
      {
        title: '無我の境地',
        description: '対戦相手の効果によって行動権を消費しない',
        effect: () => Effect.keyword(stack, self, self, '無我の境地'),
      },
      {
        title: '東の空へ',
        description: '味方を手札に戻す',
        condition: canBounce,
        effect: async () => {
          const [unit] = await EffectHelper.pickUnit(
            stack,
            owner,
            ally,
            '手札に戻すユニットを選んでください。'
          );
          Effect.bounce(stack, self, unit);
          returned = EffectHelper.returningToHand(unit);
        },
      },
      {
        title: '東の空へ',
        description: '敵ユニットを消滅',
        condition:
          canBounce &&
          owner.hand.length < stack.core.room.rule.player.max.hand &&
          EffectHelper.isUnitSelectable(stack.core, enemy, owner),
        effect: async () => {
          if (!returned) return;
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            enemy,
            '消滅させるユニットを選んでください。'
          );
          Effect.delete(stack, self, target);
        },
      },
    ]);
  },
};
