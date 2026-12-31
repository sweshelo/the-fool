import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const exchange = async (stack: StackWithCard<Unit>) => {
  const self = stack.processing;
  const owner = self.owner;
  if (!owner.hand.length) return;
  await System.show(stack, 'チェンジジャグリング', '手札を1枚捨てる\nカードを1枚引く');
  const [card] = await EffectHelper.selectCard(
    stack,
    owner,
    owner.hand,
    '捨てるカードを選択してください'
  );
  Effect.break(stack, self, card);
  EffectTemplate.draw(owner, stack.core);
};

// PR-118 道化師メイ
export const effects: CardEffects = {
  // ■チェンジジャグリング
  // このユニットがフィールドに出た時、またはあなたのターン開始時、あなたは手札を1枚選んで捨てる。そうした場合、あなたはカードを1枚引く。
  // ■サイレントマジック
  // あなたがプレイヤーアタックを受けた時、プレイヤーアタックしたユニットに【沈黙】を与える。
  // あなたの【道化師】ユニットが破壊された時、【道化師】ユニットのカードを1枚ランダムで手札に加える。
  onDriveSelf: exchange,

  onTurnStart: async (stack: StackWithCard<Unit>) => {
    if (stack.source === stack.processing.owner) await exchange(stack);
  },

  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.target !== owner ||
      !(stack.source instanceof Unit) ||
      EffectHelper.presence(stack, stack.source) !== 'present'
    )
      return;
    await System.show(stack, 'サイレントマジック', 'アタックしたユニットに【沈黙】を付与');
    Effect.keyword(stack, self, stack.source, '沈黙');
  },

  onBreak: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    if (
      !(stack.target instanceof Unit) ||
      stack.target.owner !== owner ||
      !stack.target.catalog.species?.includes('道化師')
    )
      return;
    await System.show(stack, 'サイレントマジック', '【道化師】を1枚引く');
    EffectTemplate.reinforcements(stack, owner, { species: '道化師' });
  },
};
