import Box from '@mui/material/Box'
import { useState } from 'react'
import { CONNECTION_ERROR_MESSAGE } from '../../api/errorMessages.ts'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { ErrorSnackbar } from '../../components/ErrorSnackbar.tsx'
import { LoadErrorAlert } from '../../components/LoadErrorAlert.tsx'
import { LoadingIndicator } from '../../components/LoadingIndicator.tsx'
import type { Category, TransactionType } from './categoryApi.ts'
import { CategoryFormDialog } from './CategoryFormDialog.tsx'
import { CategoryGroup } from './CategoryGroup.tsx'
import { useCategories, useSetCategoryActive } from './useCategories.ts'

const groups: { type: TransactionType; title: string }[] = [
  { type: 'Expense', title: 'Gastos' },
  { type: 'Income', title: 'Ingresos' },
]

export function CategoryList() {
  const { data: categories, isFetching, refetch } = useCategories()
  const setActive = useSetCategoryActive()
  const [renaming, setRenaming] = useState<Category | null>(null)
  const [deactivating, setDeactivating] = useState<Category | null>(null)

  if (!categories) {
    return isFetching ? (
      <LoadingIndicator label="Cargando las categorías" />
    ) : (
      <LoadErrorAlert onRetry={() => refetch()} />
    )
  }

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          alignItems: 'start',
        }}
      >
        {groups.map(({ type, title }) => (
          <CategoryGroup
            key={type}
            type={type}
            title={title}
            categories={categories.filter((category) => category.type === type)}
            pendingId={setActive.isPending ? setActive.variables.id : undefined}
            onRename={setRenaming}
            onDeactivate={setDeactivating}
            onReactivate={({ id }) => setActive.mutate({ id, isActive: true })}
          />
        ))}
      </Box>
      {renaming && <CategoryFormDialog category={renaming} onClose={() => setRenaming(null)} />}
      {deactivating && (
        <ConfirmDialog
          title={`¿Desactivar “${deactivating.name}”?`}
          isPending={setActive.isPending}
          onConfirm={() =>
            setActive.mutate(
              { id: deactivating.id, isActive: false },
              { onSettled: () => setDeactivating(null) },
            )
          }
          onCancel={() => setDeactivating(null)}
        >
          No vas a poder usarla en movimientos nuevos. Los que ya la tienen no cambian, y podés
          reactivarla cuando quieras.
        </ConfirmDialog>
      )}
      <ErrorSnackbar open={setActive.isError} onClose={() => setActive.reset()}>
        {CONNECTION_ERROR_MESSAGE}
      </ErrorSnackbar>
    </>
  )
}
