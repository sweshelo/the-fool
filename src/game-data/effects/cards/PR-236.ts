import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-236 決意表明
export const effects: CardEffects = {
  // ■選略・決意表明
  // あなたの赤属性ユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手のユニットからランダムで2体に2000ダメージを与える。
  // ②：対戦相手のコスト2以下の全てのユニットにターン終了時まで【防御禁止】を与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      stack.target.catalog.color === Color.RED &&
      owner.opponent.field.some(unit => !unit.leaving)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const targets = owner.opponent.field.filter(unit => !unit.leaving);
    const lowCost = targets.filter(unit => unit.catalog.cost <= 2);

    const choice = await EffectHelper.choice(stack, owner, '選略・決意表明', [
      { id: '1', description: '相手ユニット2体に2000ダメージ' },
      {
        id: '2',
        description: '相手のコスト2以下の全ユニットに【防御禁止】を付与',
        condition: lowCost.length > 0,
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・決意表明', '相手ユニット2体に2000ダメージ');
        for (const target of EffectHelper.random(targets, 2))
          Effect.damage(stack, self, target, 2000);
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・決意表明',
          '相手のコスト2以下の全ユニットに【防御禁止】を付与'
        );
        for (const target of lowCost)
          Effect.keyword(stack, self, target, '防御禁止', { event: 'turnEnd', count: 1 });
        break;
      }
    }
  },
};
