import type PokeymanzActor from "../../documents/actor.mjs";
import type { AttributeDiceData } from "../commons/attribute-dice-field.mjs";
import type BaseActorData from "./base-actor.mjs";

/**
 * Base Actor Data Model
 */
export interface BaseActorStats {
  toughness: {
    value: number;
  };
  pokemonTypes: {
    primary: {
      value: string;
    };
    secondary: {
      value: string;
    };
  };
  wounds: {
    value: number;
    max: number;
  };
}

declare module "./base-actor.mjs" {
  export default interface BaseActorData {
    parent: PokeymanzActor;
    stats: BaseActorStats;
  }
}

/**
 * Pokemon Player Actor Data Model
 */
declare module "./player-pokemon.mjs" {
  export default interface PlayerPokemonData {
    attributes: {
      heart: AttributeDiceData;
      strength: AttributeDiceData;
      wisdom: AttributeDiceData;
      acuity: AttributeDiceData;
    };
    details: {
      calling: string;
      species: string;
      pronouns: string;
      age: number;
    };
    currency: number;
    notes: {
      biography: string;
      pokedexEntry: string;
    };
  }
}

/**
 * Pokemon Actor Data Model
 */
declare module "./pokemon.mjs" {
  export default interface PokemonData {
    details: {
      species: string;
      gender: string;
    };
    trainer: {
      value: foundry.documents.BaseActor | null;
      inTeam: boolean;
    };
    notes: {
      pokedexEntry: string;
    };
  }
}

/**
 * Trainer Actor Data Model
 */
declare module "./trainer.mjs" {
  export default interface TrainerData {
    attributes: {
      heart: AttributeDiceData;
      fitness: AttributeDiceData;
      research: AttributeDiceData;
      tactics: AttributeDiceData;
    };
    details: {
      calling: string;
      pronouns: string;
      age: number;
    };
    currency: number;
    notes: {
      biography: string;
    };
  }
}
