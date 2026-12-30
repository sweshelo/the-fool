import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-206 ライジングドラゴン
export const effects: CardEffects = {
  // ■竜族の誇り
  // このユニット以外のあなたの【ドラゴン】ユニットがフィールドに出るたび、このユニットの基本BPを+2000する。
  // ■竜族の真価
  // このユニットがフィールドでレベル3にクロックアップした時、あなたのフィールドに【ドラゴン】ユニットが4体以上いる場合、対戦相手の全てのユニットに8000ダメージを与える。
  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      !(stack.target instanceof Unit) ||
      stack.target === self ||
      !stack.target.catalog.species?.includes('ドラゴン')
    )
      return;
    await System.show(stack, '竜族の誇り', '基本BP+2000');
    Effect.modifyBP(stack, self, self, 2000, { isBaseBP: true });
  },

  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      self.lv !== 3 ||
      owner.field.filter(unit => unit.catalog.species?.includes('ドラゴン')).length < 4 ||
      !owner.opponent.field.length
    )
      return;
    await System.show(stack, '竜族の真価', '敵全体に8000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, self, unit, 8000);
  },
};
