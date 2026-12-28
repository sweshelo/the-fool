import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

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
    await System.show(stack, '隠密', '相手のランダム効果に選ばれにくい');
    Effect.keyword(stack, self, self, '隠密');
    if (!selectable(stack, 'opponents')) return;
    await System.show(stack, '忍法・縫い留め', '【呪傷】と【強制防御】');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '呪傷と強制防御を与えるユニット'
    );
    Effect.keyword(stack, self, unit, '呪傷');
    Effect.keyword(stack, self, unit, '強制防御');
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    if (!owner.purple) return;
    await System.show(stack, '忍法・針千本', '呪傷を持つ相手全体に3000ダメージ、紫ゲージ-1');
    opponent.field
      .filter(unit => unit.hasKeyword('呪傷'))
      .forEach(unit => Effect.damage(stack, self, unit, 3000));
    await Effect.modifyPurple(stack, self, owner, -1);
  },
};
