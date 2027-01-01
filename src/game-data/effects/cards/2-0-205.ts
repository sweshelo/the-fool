import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-205 雷人エルサンダー
export const effects: CardEffects = {
  // 【次元干渉／コスト3】
  // 【神託】
  // （奇跡を発動すると【神託】は取り除かれる）
  // ■奇跡・浴びせ蹴り
  // このユニットがブロックした時、このユニットに【神託】がある場合、ターン終了時までこのユニットのBPを+5000する。このユニットの【神託】を取り除く。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(
      stack,
      '次元干渉／コスト3＆神託',
      'コスト3以上にブロックされない\n奇跡を発動すると【神託】は取り除かれる'
    );
    Effect.keyword(stack, self, self, '次元干渉', { cost: 3 });
    Effect.keyword(stack, self, self, '神託');
  },

  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (!self.hasKeyword('神託')) return;
    await System.show(stack, '奇跡・浴びせ蹴り', 'BP+5000\n【神託】を取り除く');
    Effect.modifyBP(stack, self, self, 5000, { event: 'turnEnd', count: 1 });
    Effect.removeKeyword(stack, self, '神託');
  },
};
