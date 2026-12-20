import "./actor/_types";
import "./mixins/_types";

export interface DocumentSheetMetadata {
  label: string;
  types: string[];
  isDefault: boolean;
  register: boolean;
}

/**
 * Application V2 Part Context Preparation handler.
 */
export type PartContextHandler<
  Context extends Record<string, unknown> = ApplicationRenderContext,
  Options extends Record<string, unknown> = ApplicationRenderOptions,
> = (context: Context, options: Options) => Promise<Context>;
