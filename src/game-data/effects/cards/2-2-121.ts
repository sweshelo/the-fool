import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■圧倒的小者感
  // 対戦相手のユニットがフィールドに出た時、このユニットを破壊する。そうした場合、フィールドに出たユニットにターン終了時まで【進化禁止】を与え、あなたはインターセプトカードを1枚引く。あなたの紫ゲージを+1する。
  onDrive: async (stack: StackWithCard<Unit>): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    if (
      !(target instanceof Unit) ||
      target.owner.id !== owner.opponent.id ||
      !owner.field.some(unit => unit.id === self.id)
    )
      return;

    await System.show(
      stack,
      '圧倒的小者感',
      '自身を破壊\n【進化禁止】を与える\nインターセプトカードを1枚引く\n紫ゲージ+1'
    );
    Effect.break(stack, self, self);
    Effect.keyword(stack, self, target, '進化禁止', { event: 'turnEnd', count: 1 });
    EffectTemplate.reinforcements(stack, owner, { type: ['intercept'] });
    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
