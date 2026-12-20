import BaseActorData from "./base-actor.mjs";
import NotesHTMLField from "../fields/notes-html-field.mjs";
import AttributeData from "../attribute-data.mjs";

export default class PlayerPokemonData extends BaseActorData {
  static LOCALIZATION_PREFIXES = [
    "POKEYMANZ.BASE_ACTOR",
    "POKEYMANZ.PLAYER_POKEMON",
  ];

  /**@inheritdoc */
  static defineSchema() {
    const fields = foundry.data.fields;
    return {
      ...super.defineSchema(),
      progress: new fields.SchemaField({
        advancement: new fields.NumberField({ initial: 0 }),
        experience: new fields.NumberField({ initial: 0 }),
      }),
      attributes: new fields.SchemaField({
        heart: new fields.EmbeddedDataField(AttributeData),
        strength: new fields.EmbeddedDataField(AttributeData),
        wisdom: new fields.EmbeddedDataField(AttributeData),
        acuity: new fields.EmbeddedDataField(AttributeData),
      }),
      details: new fields.SchemaField({
        calling: new fields.StringField({ initial: "" }),
        pronouns: new fields.StringField({ initial: "" }),
        species: new fields.StringField({ initial: "" }),
        age: new fields.NumberField({ integer: true }),
      }),
      currency: new fields.NumberField({
        initial: 0,
        integer: true,
      }),
      notes: new fields.SchemaField({
        biography: new NotesHTMLField(),
        pokedexEntry: new NotesHTMLField(),
      }),
    };
  }

  /* -------------------------------------------- */

  /* -------------------------------------------- */

  /** @override */
  async _preCreate(data, options, user) {
    const allowed = await super._preCreate(data, options, user);
    if (allowed === false) return false;

    this.parent.updateSource({
      prototypeToken: {
        actorLink: true,
        disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
        sight: {
          enabled: true,
        },
      },
    });
  }
}
