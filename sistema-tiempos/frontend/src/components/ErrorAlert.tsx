import { Alert, AlertTitle, Button } from '@mui/material'

interface ErrorAlertProps {
  title?: string
  message: string
  onRetry?: () => void
}

export const ErrorAlert = ({ title = 'Error', message, onRetry }: ErrorAlertProps) => {
  return (
    <Alert
      severity="error"
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            Reintentar
          </Button>
        )
      }
    >
      <AlertTitle>{title}</AlertTitle>
      {message}
    </Alert>
  )
}
