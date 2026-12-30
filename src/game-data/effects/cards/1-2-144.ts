import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-144 封札の煌浄光
export const effects: CardEffects = {
  // ■封札の煌浄光
  // 対戦相手のユニットがフィールドに出た時、そのユニットのレベルによって以下の効果を与える。
  // 【レベル1～2】フィールドに出たユニットに【呪縛】を与える。あなたはトリガーカードを1枚引く。
  // 【レベル3】フィールドに出たユニットを消滅させる。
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
        await System.show(stack, '封札の煌浄光', '【呪縛】を与える\nトリガーカードを1枚引く');
        Effect.keyword(stack, stack.processing, stack.target, '呪縛');
        EffectTemplate.reinforcements(stack, owner, { type: ['trigger'] });
        break;
      case 3:
        await System.show(stack, '封札の煌浄光', 'ユニットを消滅');
        Effect.delete(stack, stack.processing, stack.target);
        break;
    }
  },
};
