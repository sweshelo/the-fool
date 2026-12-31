import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-222 魔候アンドラス
export const effects: CardEffects = {
  // ■宵闇の共鳴
  // このユニットがフィールドに出た時、あなたのフィールドにこのユニット以外の【悪魔】ユニットがいる場合、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。
  // このユニットがアタックした時、あなたのフィールドに【不死】ユニットがいる場合、対戦相手のコスト3以上のユニットを1体選ぶ。あなたは1ライフダメージを受ける。選んだユニットを破壊する。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.field.some(unit => unit !== self && unit.catalog.species?.includes('悪魔'))) return;
    const [card] = EffectHelper.random(owner.opponent.trigger);
    if (!card) return;

    await System.show(stack, '宵闇の共鳴', '相手のトリガーゾーンを1枚破壊');
    Effect.break(stack, self, card);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      !unit.leaving && unit.owner === owner.opponent && unit.catalog.cost >= 3;
    if (
      !owner.field.some(unit => unit.catalog.species?.includes('不死')) ||
      !EffectHelper.isUnitSelectable(stack.core, filter, owner)
    )
      return;

    await System.show(
      stack,
      '宵闇の共鳴',
      '自身に1ライフダメージ\n相手のコスト3以上のユニットを破壊'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '破壊するユニットを選択してください'
    );
    Effect.modifyLife(stack, self, owner, -1);
    Effect.break(stack, self, target);
  },
};
