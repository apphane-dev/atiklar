import { computed, type Action } from '@reatom/core'

// Adapted from reatom/reusables, see LICENSE.md.
export const withCommand =
  (label: string | (() => string), keys: string[], available = () => true) =>
  (target: Action<[], void>) => ({
    keys,
    shortcut: keys[0]?.replace(/^Key/, '').replace('Escape', 'Esc'),
    label: computed(
      () => (typeof label === 'string' ? label : label()),
      `${target.name}.label`,
    ),
    available: computed(available, `${target.name}.available`),
  })
