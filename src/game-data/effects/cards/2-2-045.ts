import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-045 ガンマバースト
export const effects: CardEffects = {
  // ■ガンマバースト
  // あなたのユニットがフィールドに出た時、そのユニットを手札に戻す。そうした場合、手札に戻したユニットのコスト以下の対戦相手の全てのユニットの行動権を消費する。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(
      stack,
      'ガンマバースト',
      '登場したユニットを手札に戻す\nそのコスト以下の敵全体の行動権を消費'
    );
    const cost = stack.target.catalog.cost;
    Effect.bounce(stack, stack.processing, stack.target, 'hand');
    for (const unit of owner.opponent.field.filter(unit => unit.catalog.cost <= cost))
      Effect.activate(stack, stack.processing, unit, false);
  },
};
