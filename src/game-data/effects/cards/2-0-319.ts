import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-319 疾風の小太郎
export const effects: CardEffects = {
  // ■選略・乱破衆筆頭
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：あなたの【忍者】ユニットに【不屈】を与える。
  // ②：あなたの【忍者】ユニットに【秩序の盾】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const ninjas = owner.field.filter(unit => unit.catalog.species?.includes('忍者'));
    if (!ninjas.length) return;

    const choice = await EffectHelper.choice(stack, owner, '選略・乱破衆筆頭', [
      { id: '1', description: '【忍者】に【不屈】を付与' },
      { id: '2', description: '【忍者】に【秩序の盾】を付与' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・乱破衆筆頭', '【忍者】に【不屈】を付与');
        for (const target of ninjas) Effect.keyword(stack, self, target, '不屈');
        break;
      }
      case '2': {
        await System.show(stack, '選略・乱破衆筆頭', '【忍者】に【秩序の盾】を付与');
        for (const target of ninjas) Effect.keyword(stack, self, target, '秩序の盾');
        break;
      }
    }
  },
};
