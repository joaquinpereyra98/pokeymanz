import "@client/global.mjs";
import Canvas from "@client/canvas/board.mjs";
import "./src/_types";
import * as _animejs from "animejs";

declare global {
  /**
   * A simple event framework used throughout Foundry Virtual Tabletop.
   * When key actions or events occur, a "hook" is defined where user-defined callback functions can execute.
   * This class manages the registration and execution of hooked callback functions.
   */
  class Hooks extends foundry.helpers.Hooks {}
  /**
   * Retrieve a Document by its Universally Unique Identifier (uuid).
   */
  const fromUuid: typeof foundry.utils.fromUuid;
  /**
   * Retrieve a Document by its Universally Unique Identifier (uuid) synchronously.
   */
  const fromUuidSync: typeof foundry.utils.fromUuidSync;

  /**
   * The singleton game canvas
   */
  const canvas: Canvas;

  // Bundled Libraries
  const animejs: typeof _animejs;
}
