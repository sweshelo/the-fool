import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-083 エラーラン
export const effects: CardEffects = {
  // ■エラーラン
  // あなたのユニットがアタックした時、あなたのユニットを1体選ぶ。それをあなたの手札に戻す。そうした場合、戦闘終了時までアタックしたユニットに「ブロックされない」効果を与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!(stack.target instanceof Unit)) return;

    await System.show(stack, 'エラーラン', '自ユニットを手札に戻す\nブロックされない');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand'); // 複製・ウィルスは離脱時に除外され、手札上限時は捨札へ移る。
    if (
      target === stack.target ||
      target.leaving?.destination !== 'hand' ||
      target.isCopy ||
      target.catalog.species?.includes('ウィルス') ||
      owner.hand.length >= stack.core.room.rule.player.max.hand
    )
      return;
    Effect.keyword(stack, self, stack.target, '次元干渉', {
      cost: 0,
      event: '_postBattle',
      count: 1,
    });
  },
};
