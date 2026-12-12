import type { IAtom } from '@/submodule/suit/types/game/card';
import type { Player } from '../Player';

export class Atom implements IAtom {
  /** 試合の中で一意な ID。作った順の連番（Core.nextCardId） */
  id: string;
  #owner: Player;

  constructor(player: Player) {
    this.#owner = player;
    this.id = player.core.nextCardId();
  }

  get owner(): Player {
    return this.#owner;
  }
}
