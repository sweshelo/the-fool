import { reinforcementSupporter } from './shared/supporter';

// 1-1-019 スポアガール
// ■援軍／珍獣
// このユニットがフィールドに出た時、【珍獣】ユニットのカードを1枚ランダムで手札に加える。
// ■サポーター／珍獣
// あなたの【珍獣】ユニットのBPを+1000する。
export const effects = reinforcementSupporter('珍獣');
