import { useOutletContext } from 'react-router-dom'

export type CheckoutStep = 1 | 2 | 3

/** Lets the checkout page move the header's steps to "Done" once the order is placed. */
export const useCheckoutStep = () => useOutletContext<(step: CheckoutStep) => void>()
