import {
  ApplicationRenderContext,
  ApplicationRenderOptions,
} from "@client/applications/_types.mjs";

import * as data from "../../data/_module.mjs";
import * as documents from "../../documents/_module.mjs";

declare module "./pokemon-sheet.mjs" {
  export default interface PokemonSheet {
    actor: Omit<documents.PokeymanzActor, "system"> & {
      system: data.actor.PokemonData;
    };
  }
}

declare module "./player-pokemon-sheet.mjs" {
  export default interface PlayerPokemonSheet {
    actor: Omit<documents.PokeymanzActor, "system"> & {
      system: data.actor.PlayerPokemonData;
    };
  }
}

declare module "./trainer-sheet.mjs" {
  export default interface TrainerSheet {
    actor: Omit<documents.PokeymanzActor, "system"> & {
      system: data.actor.TrainerData;
    };
  }
}