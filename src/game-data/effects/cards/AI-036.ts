import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { selectable } from '../engine/festival';

// AI-036 百角獣バロック
// 【不屈】
// ■百の角、千の枝
// このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。あなたのフィールドにあるユニットのコスト1種類につき、それの基本BPを-1500する。
// ■森の分け前
// このユニットが戦闘に勝利した時、あなたの全てのユニットの基本BPを+1000する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '不屈', 'ターン終了時にも行動権を回復');
    Effect.keyword(stack, self, self, '不屈');
    if (!selectable(stack, 'opponents')) return;
    await System.show(stack, '百の角、千の枝', '味方のコストの種類×基本BP-1500');
    const [unit] = await EffectHelper.pickUnit(stack, owner, 'opponents', '基本BPを下げるユニット');
    Effect.modifyBP(stack, self, unit, -1500 * new Set(owner.field.map(u => u.catalog.cost)).size, {
      isBaseBP: true,
    });
  },
  onWinSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '森の分け前', '味方全体の基本BP+1000');
    owner.field.forEach(unit => Effect.modifyBP(stack, self, unit, 1000, { isBaseBP: true }));
  },
};
