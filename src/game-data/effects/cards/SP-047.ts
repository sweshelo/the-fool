import { type Card, type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 7 && card.catalog.color === Color.BLUE;

// SP-047 幻惑のメフィスト
export const effects: CardEffects = {
  // ■幻惑の大鎌
  // このユニットがフィールドに出た時、あなたのフィールドのユニットが2体以下の場合、あなたの捨札にあるコスト7以下の進化ユニット以外の青属性ユニットをランダムで3体まで【特殊召喚】する。そうした場合、あなたは3ライフダメージを受ける。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.length > 2) return;
    const targets = EffectHelper.random(owner.trash.filter(canSummon), 3);
    if (!targets.length) return;

    await System.show(
      stack,
      '幻惑の大鎌',
      '捨札から青属性のコスト7以下のユニットを3体まで特殊召喚\n自身に3ライフダメージ'
    );
    let summoned = false;
    for (const target of targets) {
      if (await Effect.summon(stack, self, target)) summoned = true;
    }
    if (summoned) Effect.modifyLife(stack, self, owner, -3);
  },
};
