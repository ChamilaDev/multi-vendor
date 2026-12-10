import type { MouseEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/** Scroll to #deals on the home page, or go there. */
export function useGoToDeals() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (e?: MouseEvent) => {
    e?.preventDefault()
    const el = pathname === '/' ? document.getElementById('deals') : null
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      history.replaceState(history.state, '', '#deals')
    } else {
      navigate('/#deals')
    }
  }
}
