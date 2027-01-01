import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      unit.owner.id === owner.id && unit.id !== self.id && !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, 'これが小物の生き様よ！', '自身以外の味方1体を破壊\n紫ゲージ+2');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
    if (target.leaving?.destination === 'trash') await Effect.modifyPurple(stack, self, owner, 2);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      (owner.purple ?? 0) < 2 ||
      owner.field.length > 4 ||
      owner.field.length >= stack.core.room.rule.player.max.field
    )
      return;

    const candidates = owner.trash.filter(
      card =>
        EffectHelper.isUnit(card, true) &&
        card.catalog.cost === 3 &&
        card.catalog.color === Color.PURPLE
    );
    const [target] = EffectHelper.random(candidates);
    if (!(target instanceof Unit)) return;

    await System.show(
      stack,
      'これが小物の生き様よ！',
      '捨札からコスト3の紫属性ユニットを【特殊召喚】\n紫ゲージ-2'
    );
    await Effect.summon(stack, self, target);
    await Effect.modifyPurple(stack, self, owner, -2);
  },
};
