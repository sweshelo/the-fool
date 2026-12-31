import { type Card, type Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canSummon = (card: Card): card is Unit =>
  EffectHelper.isUnit(card, true) && card.catalog.cost <= 1 && card.catalog.color === Color.BLUE;

// PR-228 革命の熾天使
export const effects: CardEffects = {
  // ■革命の熾天使
  // 対戦相手のユニットがアタックした時、以下の効果から1つを選び発動する。
  // ①：あなたのフィールドにユニットが3体以下の場合、あなたのCPを-1する。あなたの捨札にあるコスト1以下の青属性ユニットをランダムで2体まで【特殊召喚】し、デスカウンター［1］を与える。
  // ②：あなたの捨札にあるコスト1以下の青属性ユニットをランダムで1体【特殊召喚】し、デスカウンター［1］を与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      owner.field.length < stack.core.room.rule.player.max.field &&
      owner.trash.some(canSummon)
    );
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner, '革命の熾天使', [
      {
        id: '1',
        description: 'CP-1\n2体まで【特殊召喚】しデスカウンター［1］を付与',
        condition: owner.field.length <= 3 && owner.cp.current >= 1,
      },
      { id: '2', description: '1体【特殊召喚】しデスカウンター［1］を付与' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '革命の熾天使',
          'CP-1\n2体まで【特殊召喚】しデスカウンター［1］を付与'
        );
        Effect.modifyCP(stack, self, owner, -1);
        for (const target of EffectHelper.random(owner.trash.filter(canSummon), 2)) {
          const unit = await Effect.summon(stack, self, target);
          if (unit) Effect.death(stack, self, unit, 1);
        }
        break;
      }
      case '2': {
        await System.show(stack, '革命の熾天使', '1体【特殊召喚】しデスカウンター［1］を付与');
        const [target] = EffectHelper.random(owner.trash.filter(canSummon));
        const unit = target && (await Effect.summon(stack, self, target));
        if (unit) Effect.death(stack, self, unit, 1);
        break;
      }
    }
  },
};
