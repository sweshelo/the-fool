import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-114 サイレントウィッシュ
export const effects: CardEffects = {
  // ■サイレントウィッシュ
  // あなたのユニットがフィールドに出た時、あなたのユニット1体と対戦相手のユニットを2体まで選ぶ。それらに【沈黙】を与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner) &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'サイレントウィッシュ',
      '自ユニット1体と相手ユニット2体までに【沈黙】を付与'
    );
    const [own] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '【沈黙】を与える自ユニットを選択してください'
    );
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【沈黙】を与える相手ユニットを選択してください',
      2
    );
    Effect.keyword(stack, self, own, '沈黙');
    for (const target of targets) Effect.keyword(stack, self, target, '沈黙');
  },
};
