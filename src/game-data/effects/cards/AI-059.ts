import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper } from '..';

// AI-059 一夜の大舞台
// ■一夜の大舞台
// あなたのターン開始時、あなたのフィールドにユニットが1体の場合、それにターン終了時まで【貫通】と【無我の境地】を与え、BPを+5000する。
export const effects: CardEffects = {
  checkTurnStart: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return stack.source === owner && owner.field.length === 1;
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    const [unit] = owner.field;
    if (!unit) return;
    await EffectHelper.combine(stack, [
      {
        title: '一夜の大舞台',
        description: '【貫通】を付与',
        effect: () => Effect.keyword(stack, self, unit, '貫通', { event: 'turnEnd', count: 1 }),
      },
      {
        title: '一夜の大舞台',
        description: '【無我の境地】を付与',
        effect: () =>
          Effect.keyword(stack, self, unit, '無我の境地', { event: 'turnEnd', count: 1 }),
      },
      {
        title: '一夜の大舞台',
        description: 'BP+5000',
        effect: () => Effect.modifyBP(stack, self, unit, 5000, { event: 'turnEnd', count: 1 }),
      },
    ]);
  },
};
