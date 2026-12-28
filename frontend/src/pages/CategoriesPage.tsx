import AddIcon from '@mui/icons-material/Add'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import { useState } from 'react'
import { Page } from '../components/Page.tsx'
import { CategoryFormDialog } from '../features/categories/CategoryFormDialog.tsx'
import { CategoryList } from '../features/categories/CategoryList.tsx'

export function CategoriesPage() {
  const [isCreating, setIsCreating] = useState(false)

  return (
    <Page
      title="Categorías"
      action={
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setIsCreating(true)}>
          Nueva categoría
        </Button>
      }
    >
      <Divider sx={{ mb: 2 }} />
      <CategoryList />
      {isCreating && <CategoryFormDialog onClose={() => setIsCreating(false)} />}
    </Page>
  )
}
