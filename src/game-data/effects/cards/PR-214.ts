import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-214 縄張り争い
export const effects: CardEffects = {
  // ■縄張り争い
  // <span class="font_p">［▲3］</span>ユニットがフィールドに出た時、あなたの紫ゲージが3以上の場合、フィールドに出たユニットと同じ種族の全てのユニットを破壊する。そうした場合、あなたの紫ゲージを-3する。
  checkDrive: stack =>
    (stack.processing.owner.purple ?? 0) >= 3 &&
    stack.target instanceof Unit &&
    !!stack.target.catalog.species?.length,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    await System.show(
      stack,
      '縄張り争い',
      '登場したユニットと同じ種族の全ユニットを破壊\n紫ゲージ-3'
    );
    const { species } = stack.target.catalog;
    const targets = stack.core.players
      .flatMap(player => player.field)
      .filter(unit => !unit.leaving && unit.catalog.species?.some(kind => species?.includes(kind)));
    for (const unit of targets) Effect.break(stack, stack.processing, unit);
    if (targets.some(unit => unit.leaving?.destination === 'trash'))
      await Effect.modifyPurple(stack, stack.processing, owner, -3);
  },
};
