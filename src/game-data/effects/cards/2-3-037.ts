import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-037 魔王の逆鱗
export const effects: CardEffects = {
  // ■魔王の逆鱗
  // あなたの【悪魔】ユニットが破壊された時、対戦相手の全てのユニットに【オーバーヒート】を与え、対戦相手のユニットからランダムで1体に5000ダメージを与える。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.target.catalog.species?.includes('悪魔') === true &&
    stack.processing.owner.opponent.field.some(unit => !unit.leaving),
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '魔王の逆鱗',
      '敵全体に【オーバーヒート】を与える\nランダムな敵1体に5000ダメージ'
    );
    const targets = owner.opponent.field.filter(unit => !unit.leaving);
    for (const unit of targets) Effect.keyword(stack, stack.processing, unit, 'オーバーヒート');
    const [target] = EffectHelper.random(targets);
    if (target) Effect.damage(stack, stack.processing, target, 5000);
  },
};
