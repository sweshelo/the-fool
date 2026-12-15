import catalog from '@/game-data/catalog';
import type { PlayerDeck } from '@/submodule/suit/types';
import { validateDeckForMode } from '@/submodule/suit/matching';
import type { MatchingModeDefinition, ValidationResult } from './types';

/**
 * デッキバリデーター
 * モードのカード制限・デッキ制限を検証する（判定は suit の共通実装を使う）
 */
export class DeckValidator {
  validate(mode: MatchingModeDefinition, playerDeck: PlayerDeck): ValidationResult {
    return validateDeckForMode(mode, playerDeck, cardId => catalog.get(cardId));
  }
}
