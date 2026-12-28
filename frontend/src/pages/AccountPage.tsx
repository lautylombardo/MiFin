import { Page } from '../components/Page.tsx'
import { AccountDetails } from '../features/account/AccountDetails.tsx'

export function AccountPage() {
  return (
    <Page title="Cuenta">
      <AccountDetails />
    </Page>
  )
}
