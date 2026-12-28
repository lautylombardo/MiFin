import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import RadioGroup, { type RadioGroupProps } from '@mui/material/RadioGroup'

export function TransactionTypeField(props: RadioGroupProps) {
  return (
    <RadioGroup row aria-label="Tipo" {...props} sx={{ justifyContent: 'center' }}>
      <FormControlLabel value="Expense" control={<Radio />} label="Gasto" />
      <FormControlLabel value="Income" control={<Radio />} label="Ingreso" />
    </RadioGroup>
  )
}
