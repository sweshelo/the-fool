import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-012 灯盗りのルチカ
// 【隠密】
// ■街灯をひとつ
// このユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それに【呪縛】を与える。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '隠密', '相手のランダム効果に選ばれにくい');
    Effect.keyword(stack, self, self, '隠密');
  },
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!selectable(stack, 'opponents')) return;
    await System.show(stack, '街灯をひとつ', '【呪縛】を与える');
    const [unit] = await EffectHelper.pickUnit(stack, owner, 'opponents', '呪縛を与えるユニット');
    Effect.keyword(stack, self, unit, '呪縛');
  },
};
