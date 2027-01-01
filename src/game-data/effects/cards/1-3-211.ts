import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-211 ヴァイオレット
export const effects: CardEffects = {
  // ■生の証明
  // このユニットがフィールドに出た時、対戦相手のコスト2以下のユニットを1体選ぶ。あなたは1ライフダメージを受ける。選んだユニットを消滅させる。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const filter = (unit: Unit) =>
      unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 2;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;

    await System.show(stack, '生の証明', '1ライフダメージ\nコスト2以下のユニットを消滅');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      '消滅させるユニットを選択してください'
    );
    Effect.modifyLife(stack, self, owner, -1);
    Effect.delete(stack, self, target);
  },
};
