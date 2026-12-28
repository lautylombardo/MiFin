import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import CategoryIcon from '@mui/icons-material/Category'
import HomeIcon from '@mui/icons-material/Home'
import SwapVertIcon from '@mui/icons-material/SwapVert'

export const navigationItems = [
  { label: 'Inicio', path: '/', Icon: HomeIcon },
  { label: 'Movimientos', path: '/movimientos', Icon: SwapVertIcon },
  { label: 'Categorías', path: '/categorias', Icon: CategoryIcon },
  { label: 'Cuenta', path: '/cuenta', Icon: AccountBalanceWalletIcon },
]
