import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';

// ツイン・ゴブレット
// ■ツイン・ゴブレット
// 対戦相手のレベル2以上のユニットを1体選ぶ。それのレベルを1にする。あなたのユニットを1体選ぶ。それのレベルをこの効果で下げたレベルの数だけ上げる。
export const effects: CardEffects = {
  checkJoker: (owner, core) =>
    EffectHelper.isUnitSelectable(core, unit => unit.owner !== owner && unit.lv >= 2, owner) &&
    EffectHelper.isUnitSelectable(core, unit => unit.owner === owner && unit.lv < 3, owner),
  onJokerSelf: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(
      stack,
      'ツイン・ゴブレット',
      '相手のレベルを1にし低下分だけ味方をレベルアップ'
    );
    const [enemy] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === opponent && unit.lv >= 2,
      'レベルを1にするユニット'
    );
    const before = enemy.lv;
    Effect.clock(stack, self, enemy, 1 - before);
    const [ally] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && unit.lv < 3,
      'レベルを上げるユニット'
    );
    Effect.clock(stack, self, ally, before - enemy.lv);
  },
};
