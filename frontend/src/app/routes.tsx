import type { RouteObject } from 'react-router'
import { PrivateRoute } from '../features/auth/PrivateRoute.tsx'
import { PublicOnlyRoute } from '../features/auth/PublicOnlyRoute.tsx'
import { AppLayout } from '../layout/AppLayout.tsx'
import { AccountPage } from '../pages/AccountPage.tsx'
import { CategoriesPage } from '../pages/CategoriesPage.tsx'
import { HomePage } from '../pages/HomePage.tsx'
import { LoginPage } from '../pages/LoginPage.tsx'
import { NotFoundPage } from '../pages/NotFoundPage.tsx'
import { RegisterPage } from '../pages/RegisterPage.tsx'
import { TransactionsPage } from '../pages/TransactionsPage.tsx'

export const routes: RouteObject[] = [
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/ingresar', element: <LoginPage /> },
      { path: '/registro', element: <RegisterPage /> },
    ],
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/movimientos', element: <TransactionsPage /> },
          { path: '/categorias', element: <CategoriesPage /> },
          { path: '/cuenta', element: <AccountPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
