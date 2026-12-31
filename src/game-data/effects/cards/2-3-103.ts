import type { Core } from '@/package/core';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const ownMarine = (self: Unit) => (unit: Unit) =>
  unit.owner === self.owner && !unit.leaving && unit.catalog.species?.includes('海洋');

function isBootable(core: Core, self: Unit) {
  const owner = self.owner;
  return (
    owner.trigger.length <= 3 &&
    owner.trigger.length < core.room.rule.player.max.trigger &&
    owner.opponent.field.some(unit => !unit.leaving) &&
    EffectHelper.isUnitSelectable(core, ownMarine(self), owner)
  );
}

// 2-3-103 隠れ家のマノミ
export const effects: CardEffects = {
  // ■起動・私のうしろに隠れててっ！
  // あなたのトリガーゾーンにカードが3枚以下の場合、あなたのフィールドの【海洋】ユニットを1体選ぶ。対戦相手のユニットからランダムで1体に選んだユニットのBP分ダメージを与える。そうした場合、選んだユニットをあなたのトリガーゾーンにセットする。
  isBootable,
  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!isBootable(stack.core, self)) return;

    await System.show(
      stack,
      '私のうしろに隠れててっ！',
      'ランダムな敵1体に選んだ【海洋】のBP分ダメージ\n選んだユニットをトリガーゾーンにセット'
    );
    const [own] = await EffectHelper.pickUnit(
      stack,
      self.owner,
      ownMarine(self),
      'トリガーゾーンにセットする【海洋】を選択してください'
    );
    const [opponent] = EffectHelper.random(self.owner.opponent.field.filter(unit => !unit.leaving));
    if (!opponent) return;

    const before = opponent.currentBP;
    Effect.damage(stack, self, opponent, own.currentBP);
    if (opponent.currentBP >= before) return;

    // 複製は場を離れると消えるので、通常の離脱処理に任せる。
    if (own.isCopy) return Effect.bounce(stack, self, own, 'trigger');

    // ダメージへの反応で空き枠が変わる前にセットし、場を離れたユニットの常時効果を解除する。
    Effect.move(stack, self, own, 'trigger');
    stack.core.fieldEffectUnmount(own, stack);
  },

  // ■なにが出るかな～！？
  // あなたの【海洋】ユニットがフィールドに出た時、あなたのデッキから1枚ランダムであなたのトリガーゾーンにカードをセットする。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      !(stack.target instanceof Unit) ||
      stack.target.owner !== owner ||
      !stack.target.catalog.species?.includes('海洋') ||
      owner.trigger.length >= stack.core.room.rule.player.max.trigger
    )
      return;

    const [card] = EffectHelper.random(owner.deck);
    if (!card) return;
    await System.show(
      stack,
      'なにが出るかな～！？',
      'デッキからランダムで1枚トリガーゾーンにセット'
    );
    Effect.move(stack, self, card, 'trigger');
  },
};
