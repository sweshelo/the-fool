import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-046 縫影のシラヌイ
// 【隠密】
// ■忍法・縫い留め
// このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それに【呪傷】と【強制防御】を与える。
// ■忍法・針千本
// ［▲1］このユニットがアタックした時、あなたの紫ゲージが1以上の場合、対戦相手の【呪傷】を持つ全てのユニットに3000ダメージを与える。あなたの紫ゲージを-1する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await EffectHelper.combine(stack, [
      {
        title: '隠密',
        description: '対戦相手の効果によって可能な限りランダムに選ばれない',
        effect: () => Effect.keyword(stack, self, self, '隠密'),
      },
      {
        title: '忍法・縫い留め',
        description: '【呪傷】を付与\n【強制防御】を付与',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          const [unit] = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            '【呪傷】と【強制防御】を与えるユニットを選んでください。'
          );
          Effect.keyword(stack, self, unit, '呪傷');
          Effect.keyword(stack, self, unit, '強制防御');
        },
      },
    ]);
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!owner.purple) return;
    const targets = opponent.field.filter(unit => unit.hasKeyword('呪傷'));
    await EffectHelper.combine(stack, [
      {
        title: '忍法・針千本',
        description: '【呪傷】を持つ敵全体に3000ダメージ',
        condition: targets.length > 0,
        effect: () => targets.forEach(unit => Effect.damage(stack, self, unit, 3000)),
      },
      {
        title: '忍法・針千本',
        description: '紫ゲージ-1',
        effect: () => Effect.modifyPurple(stack, self, owner, -1),
      },
    ]);
  },
};
