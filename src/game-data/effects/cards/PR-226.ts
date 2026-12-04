import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getOracleUnits = (stack: StackWithCard): Unit[] =>
  stack.processing.owner.field.filter(unit => unit.hasKeyword('神託'));

export const effects: CardEffects = {
  // ■円卓の使者
  // ターン開始時、ターン終了時まであなたの【神託】が発動している全てのユニットのBPを+3000し、【加護】と【破壊効果耐性】と【沈黙効果耐性】を与える。
  checkTurnStart: (stack: StackWithCard): boolean => getOracleUnits(stack).length > 0,

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    await System.show(
      stack,
      '円卓の使者',
      '【神託】ユニットのBP+3000\n【加護】【破壊効果耐性】【沈黙効果耐性】を与える'
    );
    getOracleUnits(stack).forEach(unit => {
      Effect.modifyBP(stack, self, unit, 3000, { event: 'turnEnd', count: 1 });
      Effect.keyword(stack, self, unit, '加護', { event: 'turnEnd', count: 1 });
      Effect.keyword(stack, self, unit, '破壊効果耐性', { event: 'turnEnd', count: 1 });
      Effect.keyword(stack, self, unit, '沈黙効果耐性', { event: 'turnEnd', count: 1 });
    });
  },
};
