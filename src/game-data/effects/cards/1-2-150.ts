import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-150 封札の聖王具
export const effects: CardEffects = {
  // ■封札の聖王具
  // 対戦相手のユニットがフィールドに出た時、そのユニットのレベルによって以下の効果を与える。
  // 【レベル1～2】フィールドに出たユニットの基本BPを-2000し、ターン終了時まで【攻撃禁止】を与える。
  // 【レベル3】フィールドに出たユニットの基本BPを-8000する。あなたはカードを1枚引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;
    switch (stack.target.lv) {
      case 1:
      case 2:
        await System.show(stack, '封札の聖王具', '基本BP-2000\n【攻撃禁止】を与える');
        Effect.modifyBP(stack, stack.processing, stack.target, -2000, { isBaseBP: true });
        Effect.keyword(stack, stack.processing, stack.target, '攻撃禁止', {
          event: 'turnEnd',
          count: 1,
        });
        break;
      case 3:
        await System.show(stack, '封札の聖王具', '基本BP-8000\nカードを1枚引く');
        Effect.modifyBP(stack, stack.processing, stack.target, -8000, { isBaseBP: true });
        EffectTemplate.draw(owner, stack.core);
        break;
    }
  },
};
