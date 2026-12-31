import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canCounter = (stack: StackWithCard) => {
  const owner = stack.processing.owner;
  return (
    stack.source instanceof Card &&
    stack.source.owner === owner.opponent &&
    stack.target instanceof Unit &&
    stack.target.owner === owner &&
    EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
  );
};
const counter = async (stack: StackWithCard) => {
  const self = stack.processing;
  const owner = self.owner;
  await System.show(stack, 'ホーリーカウンター', '10000ダメージ');
  const [target] = await EffectHelper.pickUnit(
    stack,
    owner,
    'opponents',
    'ダメージを与えるユニットを選択してください'
  );
  Effect.damage(stack, self, target, 10000);
};

// 1-3-054 ホーリーカウンター
export const effects: CardEffects = {
  // ■ホーリーカウンター
  // 対戦相手の効果によってあなたのユニットが手札に戻った時、対戦相手のユニットを1体選ぶ。それに10000ダメージを与える。
  // 対戦相手の効果によってあなたのユニットが消滅した時、対戦相手のユニットを1体選ぶ。それに10000ダメージを与える。
  checkBounce: stack =>
    stack.option?.type === 'bounce' && stack.option.location === 'hand' && canCounter(stack),
  onBounce: counter,

  checkDelete: canCounter,
  onDelete: counter,
};
