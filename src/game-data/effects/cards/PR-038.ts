import { type Card, type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 3;

// PR-038 碧羅のエレメント・コア
export const effects: CardEffects = {
  // ■碧羅のエレメント・コア
  // あなたのターン開始時、あなたのフィールドに緑属性ユニットが2体以上いる場合、あなたの全てのユニットの基本BPを+2000する。
  // あなたのユニットがフィールドに出た時、あなたのフィールドに緑属性ユニットが2体以上で、あなたのフィールドのユニットが4体以下の場合、あなたの捨札にある進化ユニットカード以外のコスト3以下のユニットをランダムで1体【特殊召喚】する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.filter(unit => unit.catalog.color === Color.GREEN).length >= 2
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '碧羅のエレメント・コア', '自ユニット全体の基本BP+2000');
    for (const target of owner.field)
      Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
  },

  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.filter(unit => unit.catalog.color === Color.GREEN).length >= 2 &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(canSummon)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '碧羅のエレメント・コア', '捨札からコスト3以下のユニットを特殊召喚');
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (target) await Effect.summon(stack, self, target);
  },
};
