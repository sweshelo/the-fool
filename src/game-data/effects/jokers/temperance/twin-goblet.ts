import type { CardEffects, StackWithCard } from '../../schema/types';
import { Effect, EffectHelper, System } from '../..';

// ツイン・ゴブレット
// ■ツイン・ゴブレット
// 対戦相手の行動権のあるユニットを1体選ぶ。それの行動権を消費する。そうした場合、あなたの行動済ユニットを1体選ぶ。それの行動権を回復する。
export const effects: CardEffects = {
  canUseJoker: (owner, core) =>
    EffectHelper.isUnitSelectable(core, unit => unit.owner !== owner && unit.active, owner) &&
    EffectHelper.isUnitSelectable(core, unit => unit.owner === owner && !unit.active, owner),
  onJokerSelf: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(stack, 'ツイン・ゴブレット', '敵の行動権を消費\n成功時、味方の行動権を回復');
    const [enemy] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === opponent && unit.active,
      '行動権を消費するユニットを選んでください。'
    );
    Effect.activate(stack, self, enemy, false);
    if (enemy.active) return;
    const [ally] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.active,
      '行動権を回復するユニットを選んでください。'
    );
    Effect.activate(stack, self, ally, true);
  },
};
