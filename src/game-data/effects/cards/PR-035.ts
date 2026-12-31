import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-035 火のエレメント・コア
export const effects: CardEffects = {
  // ■火のエレメント・コア
  // あなたのターン開始時、あなたのフィールドに赤属性ユニットが2体以上いる場合、あなたのCPを+3する。
  // あなたのユニットがフィールドに出た時、対戦相手のトリガーゾーンにカードがない場合、対戦相手のユニットを2体まで選ぶ。それらに3000ダメージを与える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.field.filter(unit => unit.catalog.color === Color.RED).length >= 2
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '火のエレメント・コア', 'CP+3');
    Effect.modifyCP(stack, self, owner, 3);
  },

  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      !owner.opponent.trigger.length &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '火のエレメント・コア', '2体まで3000ダメージ');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください',
      2
    );
    for (const target of targets) Effect.damage(stack, self, target, 3000);
  },
};
