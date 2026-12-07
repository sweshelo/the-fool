import type { Stack } from '@/package/core/class/stack';
import type { Card, Unit } from '@/package/core/class/card';

export const sendSelectedVisualEffect = (stack: Stack, target: Unit) => {
  stack.core.room.visualEffect({
    effect: 'select',
    unitId: target.id,
  });
};

/**
 * 対象が捨札・消滅領域にあるか。
 * 効果の解決中に対象が場を離れた場合、離れたカードに Delta を付与しないために使う。
 */
export const isDiscarded = (target: Card): boolean => {
  const place = target.owner.find(target).place?.name;
  return place === 'trash' || place === 'delete';
};
