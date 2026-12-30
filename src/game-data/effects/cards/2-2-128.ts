import { Unit } from '@/package/core/class/card';
import type { KeywordEffect } from '@/submodule/suit/types';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-128 秘密の城
export const effects: CardEffects = {
  // ■秘密の城
  // あなたのユニットがフィールドに出た時、それの基本BPを+1000し、【加護】、【固着】、【秩序の盾】から1つをランダムで与える。
  checkDrive: stack =>
    stack.source.id === stack.processing.owner.id &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const { processing, target } = stack;
    const [keyword] = EffectHelper.random<KeywordEffect>(['加護', '固着', '秩序の盾']);
    if (!(target instanceof Unit) || !keyword) return;

    await System.show(stack, '秘密の城', `基本BP+1000\n【${keyword}】を付与`);
    Effect.modifyBP(stack, processing, target, 1000, { isBaseBP: true });
    Effect.keyword(stack, processing, target, keyword);
  },
};
