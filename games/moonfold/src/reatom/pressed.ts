import { action, atom, computed } from '@reatom/core'

type Source = string | number

// Each physical input owns one press. Two inputs can hold the same value.
export function reatomPressed<Value>(name: string) {
  const sources = atom<readonly { id: Source; value: Value }[]>(
    [],
    `${name}.sources`,
  )
  return computed<readonly Value[]>(
    () => sources().map((entry) => entry.value),
    name,
  ).extend(() => ({
    press: action((id: Source, value: Value) => {
      if (sources().some((entry) => entry.id === id)) return false
      sources.set([{ id, value }, ...sources()])
      return true
    }, `${name}.press`),
    release: action((id?: Source) => {
      const current = sources()
      const next =
        id === undefined ? [] : current.filter((entry) => entry.id !== id)
      if (next.length !== current.length) sources.set(next)
    }, `${name}.release`),
  }))
}
