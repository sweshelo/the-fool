import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-012 灯盗りのルチカ
// 【隠密】
// ■街灯をひとつ
// このユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それに【呪縛】を与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '隠密', '対戦相手の効果によって可能な限りランダムに選ばれない');
    Effect.keyword(stack, self, self, '隠密');
  },
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '街灯をひとつ', '【呪縛】を付与');
    const [unit] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【呪縛】を与えるユニットを選んでください。'
    );
    Effect.keyword(stack, self, unit, '呪縛');
  },
};
