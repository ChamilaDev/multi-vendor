import { useSearchParams } from 'react-router-dom'

import { applyPatch, readFilters, type FilterPatch } from './filters'

/** Filter state lives in the URL query. Updates replace the entry and keep the scroll position. */
export function useFilters() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const set = (patch: FilterPatch) => setParams((prev) => applyPatch(prev, patch), { replace: true, preventScrollReset: true })
  return { params, filters, set }
}

export type SetFilters = ReturnType<typeof useFilters>['set']
