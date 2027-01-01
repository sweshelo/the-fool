import { Effect, EffectHelper, EffectTemplate, System } from '..';
import master from '@/game-data/catalog';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Card } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant';
import type { Stack } from '@/package/core/class/stack';

const isGreaterThan4Colors = (stack: Stack) => {
  // 召喚者のフィールドに4属性揃っているか確認する
  const colors = new Set(
    stack.processing?.owner.field
      .map(unit => master.get(unit.catalogId)?.color)
      .filter(color => color !== Color.NONE && color != null)
  ).size;
  return colors >= 4;
};

export const effects: CardEffects = {
  checkDrive: (stack: StackWithCard): boolean => {
    if (!(stack.target instanceof Card)) return false;

    // 召喚者とこのカードの所有者が一致しているか確認する
    const driver = stack.target.owner;
    const player = stack.processing.owner;
    const isSamePlayer = driver.id === player.id;

    return isSamePlayer && isGreaterThan4Colors(stack);
  },

  onDrive: async (stack: StackWithCard) => {
    const player = stack.processing.owner;
    await System.show(stack, 'フラワーアレンジメント', 'カードを2枚引く');
    EffectHelper.repeat(2, () => EffectTemplate.draw(player, stack.core));
  },

  checkTurnStart: (stack: StackWithCard): boolean => {
    return (
      stack.source.id === stack.processing.owner.id &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner) &&
      isGreaterThan4Colors(stack)
    );
  },

  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, 'フラワーアレンジメント', 'ユニットを消滅');
    const targets = await EffectHelper.pickUnit(
      stack,
      stack.processing.owner,
      'opponents',
      '消滅させるユニットを選択してください',
      2
    );
    targets.forEach(unit => Effect.delete(stack, stack.processing, unit));
  },
};
