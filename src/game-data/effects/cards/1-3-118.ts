import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const summonWarrior = async (stack: StackWithCard<Unit>, cost: number) => {
  const self = stack.processing;
  const owner = self.owner;
  if (owner.field.length >= stack.core.room.rule.player.max.field) return;
  const canSummon = (card: Card): card is Unit =>
    EffectHelper.isUnit(card, true) &&
    card.catalog.cost <= cost &&
    card.catalog.species?.includes('戦士') === true;
  const [target] = EffectHelper.random(owner.trash.filter(canSummon));
  if (!target) return;
  await System.show(
    stack,
    '奔放女神のお目付け役',
    `捨札からコスト${cost}以下の【戦士】を【特殊召喚】`
  );
  await Effect.summon(stack, self, target);
};

// 1-3-118 フレイヤ
export const effects: CardEffects = {
  // ■奔放女神のお目付け役
  // このユニットがフィールドに出た時、あなたの捨札から進化ユニット以外のコスト1以下の【戦士】ユニットをランダムで1体【特殊召喚】する。
  // 対戦相手のターン終了時、あなたの捨札から進化ユニット以外のコスト2以下の【戦士】ユニットをランダムで1体【特殊召喚】する。
  // あなたがプレイヤーアタックを受けた時、あなたの捨札から進化ユニット以外のコスト3以下の【戦士】ユニットをランダムで1体【特殊召喚】する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => summonWarrior(stack, 1),

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    if (stack.source === stack.processing.owner.opponent) await summonWarrior(stack, 2);
  },

  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    if (stack.target === stack.processing.owner) await summonWarrior(stack, 3);
  },
};
