/**
 * The takes on the demo page, picked by `?variant=` on `/demo`: `tabs` (`DemoShell`: on a phone, tabs
 * for the emcee's page and the tools, with a participant's page in a drawer) and `tool-drawer`
 * (`DemoShellToolDrawer`: on a phone, just `/emcee2`, with the tools in a drawer of its own).
 */
export const DEMO_VARIANTS = ['tabs', 'tool-drawer'] as const;
export type DemoVariant = (typeof DEMO_VARIANTS)[number];

function isDemoVariant(value: string | null): value is DemoVariant {
  return DEMO_VARIANTS.some((variant) => variant === value);
}

/** The variant a query string (`?variant=tool-drawer`) asks for, or `tabs` if it names none we have. */
export function demoVariantFrom(search: string): DemoVariant {
  const asked = new URLSearchParams(search).get('variant');
  return isDemoVariant(asked) ? asked : 'tabs';
}
