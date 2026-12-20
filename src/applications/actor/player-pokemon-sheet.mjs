import BaseActorSheet from "./base-actor-sheet.mjs";
import InteractiveUIFeaturesMixin from "../mixins/InteractiveUIFeaturesMixin.mjs";
import {
  TRAINER_TEMPLATES_PATH,
  TEMPLATES_PATH,
  PLAYER_POKEMON_TEMPLATES_PATH,
} from "../../constants.mjs";

/**
 * The Pokeymanz Actor application.
 * @extends BaseActorSheet
 * @mixes InteractiveApplication
 * @mixes HandlebarsApplication
 * @alias PlayerPokemonSheet
 */
export default class PlayerPokemonSheet extends InteractiveUIFeaturesMixin(BaseActorSheet) {
  /** @inheritdoc */
  static metadata = Object.freeze(
    foundry.utils.mergeObject(
      super.metadata,
      {
        label: "POKEYMANZ.SHEETS.PlayerPokemonSheet",
        types: ["player-pokemon"],
        register: true,
      },
      { inplace: false },
    ),
  );

  /** @inheritDoc */
  static DEFAULT_OPTIONS = {
    classes: ["trainer"],
    position: {
      width: 720,
      height: 550,
    },
    actions: {
      createFeat: PlayerPokemonSheet.#createFeat,
      createAbility: PlayerPokemonSheet.#createAbility,
    },
    accordions: [
      {
        headingSelector: ".ability-container",
        contentSelector: ".ability-content",
        startCollapsed: true,
      },
    ],
  };

  /** @override */
  static _PARTS = {
    summary: {
      template: `${PLAYER_POKEMON_TEMPLATES_PATH}/summary.hbs`,
      templates: [
        `${TRAINER_TEMPLATES_PATH}/parts/sidebar.hbs`,
        `${TEMPLATES_PATH}/actors/partials/attributes-container.hbs`,
      ],
      scrollable: [""],
    },
    inventory: {
      template: `${TEMPLATES_PATH}/actors/parts/inventory.hbs`,
      scrollable: [""],
    },
    features: {
      template: `${TEMPLATES_PATH}/actors/parts/features.hbs`,
      scrollable: [""],
    },
  };

  /* -------------------------------------------- */
  /*  TABS                                        */
  /* -------------------------------------------- */

  /**@inheritdoc */
  static TABS = {
    primary: {
      tabs: [
        {
          id: "summary",
          icon: "fa-solid fa-address-card",
        },
        {
          id: "features",
          icon: "fa-solid fa-list",
        },
        {
          id: "inventory",
          icon: "fa-solid fa-backpack",
        },
        {
          id: "effects",
          icon: "fa-solid fa-bolt",
        },
        {
          id: "notes",
          icon: "fa-solid fa-notebook",
        },
      ],
      initial: "summary",
      labelPrefix: "POKEYMANZ.Sheets.TABS",
    },
  };

  /* -------------------------------------------- */
  /*  Context Preparation                         */
  /* -------------------------------------------- */

  /** @override */
  async _prepareContext(options) {
    const baseContext = await super._prepareContext(options);
    const { stats, schema, _source: source } = this.actor.system;
    return {
      ...baseContext,
      pokemonType: {
        primary: {
          ...stats.pokemonTypes.primary,
          source: source.stats.pokemonTypes.primary,
          field: schema.getField("stats.pokemonTypes.primary.value"),
        },
        secondary: {
          ...stats.pokemonTypes.secondary,
          source: source.stats.pokemonTypes.secondary,
          field: schema.getField("stats.pokemonTypes.secondary.value"),
        },
      },
      abilities: await this._prepareAbilties(),
    };
  }

  /**
   * Prepare the abilities context owned by this Pokémon
   * @returns {Promise<Array<object>>}
   * @protected
   */
  async _prepareAbilties() {
    const abilities = [];

    for (const ability of this.document.itemTypes.ability) {
      abilities.push({
        doc: ability,
        uuid: ability.uuid,
        enrichDescription:
          await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            ability.system.notes.description,
            {
              secrets: ability.isOwner,
              rollData: ability.getRollData(),
              relativeTo: ability,
            },
          ),
      });
    }

    abilities.sort((a, b) => a.sort - b.sort);

    return abilities;
  }

  /**@type {import("./_types").PartContextHandler} */
  async _prepareSummaryPart(context, options) {
    const { attributes } = this.actor.system;

    context.attributes = Object.fromEntries(
      Object.entries(attributes).map(([key, attr]) => [
        key,
        {
          faces: attr.faces,
          modifier: attr.modifier,
          icon: attr.diceIcon,
          label: attr.label,
          fields: attr.schema.fields,
        },
      ]),
    );

    return context;
  }

  /**@type {import("./_types").PartContextHandler} */
  async _prepareInventoryPart(context) {
    const items = this.actor.items
      .filter((i) => i.isEquipable)
      .sort((a, b) => (a.sort || 0) - (b.sort || 0));

    const categories = {
      backpack: {
        type: "backpack",
        icon: "fa-solid fa-backpack",
        label: _loc("POKEYMANZ.Item.Backpack"),
        items: [],
      },
      computer: {
        type: "computer",
        icon: "fa-solid fa-computer-classic",
        label: _loc("POKEYMANZ.Item.Computer"),
        items: [],
      },
    };

    await Promise.all(
      items.map(async (item) => {
        const value = item.system.notes.description;
        const targetCategory = item.system.equipped ? "backpack" : "computer";

        const enrich =
          await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            value,
            {
              secrets: item.isOwner,
              relativeTo: item,
              rollData: item.getRollData?.() ?? {},
            },
          );

        categories[targetCategory].items.push({
          doc: item,
          description: enrich,
        });
      }),
    );

    context.inventory = categories;
    return context;
  }

  /**@type {import("./_types").PartContextHandler} */
  async _prepareFeaturesPart(context) {
    const { types } = CONFIG.POKEYMANZ.items.feat;

    const items = this.actor.itemTypes.feat.sort(
      (a, b) => (a.sort || 0) - (b.sort || 0),
    );

    const categories = Object.fromEntries(
      Object.entries(types).map(([key, { label }]) => [
        key,
        {
          icon: `fa-solid fa-star-shooting fa-flip-${key === "edge" ? "both" : "horizontal"}`,
          label: _loc(label),
          items: [],
        },
      ]),
    );

    await Promise.all(
      items.map(async (item) => {
        const value = item.system.notes.description;

        const enrich =
          await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            value,
            {
              secrets: item.isOwner,
              relativeTo: item,
              rollData: item.getRollData?.() ?? {},
            },
          );

        categories[item.system.type.value].items.push({
          doc: item,
          description: enrich,
        });
      }),
    );

    context.feats = categories;
    return context;
  }

  /* -------------------------------------------- */
  /*  Event Listeners and Handlers                */
  /* -------------------------------------------- */

  /**
   * @this PlayerPokemonSheet
   * @type {foundry.applications.types.ApplicationClickAction}
   */
  static async #createFeat(event, target) {
    const { type } = target.dataset;
    const cls = foundry.documents.Item.implementation;
    if (!cls) return;

    const label = _loc(CONFIG.POKEYMANZ.items.feat.types[type]?.label);
    const doc = await cls.create(
      {
        name: _loc("DOCUMENT.New", { type: label }),
        type: "feat",
        "system.type.value": type,
      },
      { parent: this.actor },
    );
    if (!event.shiftKey) doc.sheet.render({ force: true });
  }

  /**
   * Create a new Ability item on this Pokémon
   * @this PlayerPokemonSheet
   * @type {foundry.applications.types.ApplicationClickAction}
   */
  static async #createAbility(event) {
    const doc = await foundry.documents.Item.implementation.create(
      {
        name: _loc("DOCUMENT.New", { type: "Ability" }),
        type: "ability",
      },
      { parent: this.document },
    );

    if (!event.shiftKey) doc.sheet?.render({ force: true });
  }
}
