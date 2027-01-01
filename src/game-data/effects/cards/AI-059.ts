import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper } from '..';

// AI-059 一夜の大舞台
// ■一夜の大舞台
// あなたのターン開始時、あなたのフィールドにユニットが2体以下の場合、あなたのユニットを1体選ぶ。それにターン終了時まで【貫通】と【無我の境地】と【スピードムーブ】を与え、BPを+5000する。
export const effects: CardEffects = {
  checkTurnStart: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return (
      stack.source === owner &&
      owner.field.length >= 1 &&
      owner.field.length <= 2 &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    if (owner.field.length < 1 || owner.field.length > 2) return;
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '強化するユニットを選んでください。'
    );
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
        description: 'スピードムーブを付与',
        effect: () => Effect.speedMove(stack, unit),
      },
      {
        title: '一夜の大舞台',
        description: 'BP+5000',
        effect: () => Effect.modifyBP(stack, self, unit, 5000, { event: 'turnEnd', count: 1 }),
      },
    ]);
  },
};
