import { Box, Typography, Button, Breadcrumbs, Link } from '@mui/material'
import { NavigateNext as NavigateNextIcon } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

interface BreadcrumbItem {
  label: string
  path?: string
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  breadcrumbs?: BreadcrumbItem[]
  actions?: React.ReactNode
  backButton?: boolean
  backPath?: string
}

export const PageHeader = ({
  title,
  subtitle,
  breadcrumbs,
  actions,
  backButton = false,
  backPath
}: PageHeaderProps) => {
  const navigate = useNavigate()

  const handleBack = () => {
    if (backPath) {
      navigate(backPath)
    } else {
      navigate(-1)
    }
  }

  return (
    <Box sx={{ mb: 4 }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          sx={{ mb: 2 }}
        >
          {breadcrumbs.map((item, index) => {
            if (item.path && index < breadcrumbs.length - 1) {
              return (
                <Link
                  key={index}
                  component="button"
                  variant="body2"
                  onClick={() => navigate(item.path!)}
                  sx={{ cursor: 'pointer' }}
                >
                  {item.label}
                </Link>
              )
            }
            return (
              <Typography key={index} variant="body2" color="text.secondary">
                {item.label}
              </Typography>
            )
          })}
        </Breadcrumbs>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ flex: 1 }}>
          {backButton && (
            <Button
              variant="text"
              onClick={handleBack}
              sx={{ mb: 1 }}
            >
              ← Volver
            </Button>
          )}
          <Typography variant="h4" gutterBottom>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions && (
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            {actions}
          </Box>
        )}
      </Box>
    </Box>
  )
}
