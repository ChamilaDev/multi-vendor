import { createBrowserRouter } from 'react-router-dom'

import { CheckoutLayout, RootLayout, SellerLayout, ShopLayout } from '@/components/layout/RootLayout'
import Aisle from '@/pages/Aisle'
import Cart from '@/pages/Cart'
import Checkout from '@/pages/Checkout'
import Credits from '@/pages/Credits'
import Home from '@/pages/Home'
import Kit from '@/pages/Kit'
import NotFound from '@/pages/NotFound'
import Orders from '@/pages/Orders'
import Product from '@/pages/Product'
import Search from '@/pages/Search'
import Store from '@/pages/Store'
import AddProduct from '@/pages/seller/AddProduct'
import Dashboard from '@/pages/seller/Dashboard'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <ShopLayout />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/aisle/:id', element: <Aisle /> },
          { path: '/p/:slug', element: <Product /> },
          { path: '/shop/:id', element: <Store /> },
          { path: '/search', element: <Search /> },
          { path: '/cart', element: <Cart /> },
          { path: '/orders', element: <Orders /> },
          { path: '/credits', element: <Credits /> },
          { path: '/kit', element: <Kit /> },
          { path: '*', element: <NotFound /> },
        ],
      },
      {
        element: <CheckoutLayout />,
        children: [{ path: '/checkout', element: <Checkout /> }],
      },
      {
        element: <SellerLayout />,
        children: [
          { path: '/seller', element: <Dashboard /> },
          { path: '/seller/products/new', element: <AddProduct /> },
        ],
      },
    ],
  },
])
