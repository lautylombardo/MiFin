import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import { passwordRequirements } from './passwordRequirements.ts'

interface PasswordRequirementListProps {
  password: string
}

export function PasswordRequirementList({ password }: PasswordRequirementListProps) {
  return (
    <List dense disablePadding aria-label="Requisitos de la contraseña">
      {passwordRequirements.map(({ label, isMet }) => (
        <ListItem key={label} disablePadding>
          <ListItemIcon sx={{ minWidth: 32 }}>
            {isMet(password) ? (
              <CheckCircleIcon color="success" fontSize="small" titleAccess="Cumplido:" />
            ) : (
              <RadioButtonUncheckedIcon color="disabled" fontSize="small" titleAccess="Pendiente:" />
            )}
          </ListItemIcon>
          <ListItemText primary={label} />
        </ListItem>
      ))}
    </List>
  )
}
