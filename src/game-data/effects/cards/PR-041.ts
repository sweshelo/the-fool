import { type Card, type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) &&
  card.catalog.cost <= 2 &&
  card.catalog.species?.includes('舞姫') === true;

// PR-041 OI-RAN
export const effects: CardEffects = {
  // ■花魁の誘惑
  // このユニットがフィールドに出た時、あなたの捨札にあるコスト2以下の【舞姫】ユニットをランダムで1体【特殊召喚】する。
  // ターン開始時、対戦相手のユニットを1体選ぶ。それにあなたのフィールドにいる【舞姫】1体につき1500ダメージを与える。
  // ターン終了時、自身のレベルを+1する。
  // ■歓楽街に消ゆ
  // このユニットがフィールドでレベル3にクロックアップした時、対戦相手のユニットを1体選ぶ。それとこのユニットを破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.length >= stack.core.room.rule.player.max.field) return;
    const [target] = EffectHelper.random(owner.trash.filter(canSummon));
    if (!target) return;

    await System.show(stack, '花魁の誘惑', '捨札からコスト2以下の【舞姫】を特殊召喚');
    await Effect.summon(stack, self, target);
  },

  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    const damage = owner.field.filter(unit => unit.catalog.species?.includes('舞姫')).length * 1500;

    await System.show(stack, '花魁の誘惑', `相手ユニットに${damage}ダメージ`);
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, damage);
  },

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (self.lv >= 3) return;

    await System.show(stack, '花魁の誘惑', 'レベル+1');
    Effect.clock(stack, self, self, 1);
  },

  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (self.lv !== 3 || !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(stack, '歓楽街に消ゆ', '相手ユニットと自身を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
    Effect.break(stack, self, self);
  },
};
