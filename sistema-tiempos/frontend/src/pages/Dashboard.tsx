import { useState } from 'react'
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button,
  Paper
} from '@mui/material'
import { useSelector } from 'react-redux'
import {
  Assignment,
  CheckCircle,
  Assessment,
  AccessTime,
  PendingActions,
  Cancel,
  People
} from '@mui/icons-material'
import { RootState } from '../store/store'
import { useTimeReports } from '../hooks/useTimeReports'
import { usePendingApprovals } from '../hooks/usePendingApprovals'
import { formatDateReadable, formatHours } from '../utils/format'
import { getCurrentMonthRange } from '../utils/dateHelpers'
import { useNavigate } from 'react-router-dom'

const Dashboard = () => {
  const navigate = useNavigate()
  const user = useSelector((state: RootState) => state.auth.user)
  const { reports: myReports, loading: reportsLoading } = useTimeReports({})
  const { pendingReports, loading: approvalsLoading } = usePendingApprovals()

  const [monthRange] = useState(getCurrentMonthRange())

  // Calcular estadísticas
  const myPendingReports = myReports.filter(r => r.status === 'ENVIADO').length
  const myApprovedReports = myReports.filter(r => r.status === 'APROBADO').length
  const myRejectedReports = myReports.filter(r => r.status === 'RECHAZADO').length
  const myDraftReports = myReports.filter(r => r.status === 'BORRADOR').length

  // Horas del mes actual
  const totalHoursThisMonth = myReports
    .filter(r => {
      const reportDate = new Date(r.reportDate)
      return reportDate >= monthRange.start && reportDate <= monthRange.end
    })
    .reduce((sum, r) => sum + r.totalHours, 0)



  // Reportes recientes (últimos 5)
  const recentReports = [...myReports]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  const pendingForApproval = pendingReports.length

  const isDirector = user?.roles.includes('DIRECTOR') || user?.roles.includes('ADMINISTRADOR')
  const isContabilidad = user?.roles.includes('CONTABILIDAD') || user?.roles.includes('ADMINISTRADOR')
  const isProfesional = user?.roles.includes('PROFESIONAL')

  const loading = reportsLoading || approvalsLoading

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Bienvenido, {user?.firstName} {user?.lastName}
      </Typography>

      {/* Estadísticas Principales */}
      <Grid container spacing={4} sx={{ mb: 4 }}>
        {/* Mis Reportes Pendientes */}
        {isProfesional && (
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', minHeight: 180, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PendingActions color="primary" sx={{ mr: 2, fontSize: 50 }} />
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Pendientes</Typography>
                </Box>
                <Typography variant="h3" color="primary" sx={{ fontWeight: 'bold' }}>
                  {myPendingReports}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  Reportes enviados a aprobación
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Mis Reportes Aprobados */}
        {isProfesional && (
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', minHeight: 180, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <CheckCircle color="success" sx={{ mr: 2, fontSize: 50 }} />
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Aprobados</Typography>
                </Box>
                <Typography variant="h3" color="success.main" sx={{ fontWeight: 'bold' }}>
                  {myApprovedReports}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  Total aprobados este mes
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Horas del Mes */}
        {isProfesional && (
          <Grid item xs={12} md={6}>
            <Card sx={{ height: '100%', minHeight: 180, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <AccessTime color="info" sx={{ mr: 2, fontSize: 50 }} />
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Horas del Mes</Typography>
                </Box>
                <Typography variant="h3" color="info.main" sx={{ fontWeight: 'bold' }}>
                  {formatHours(totalHoursThisMonth)}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  Horas reportadas en curso
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Aprobaciones Pendientes (solo para directores) */}
        {isDirector && (
          <Grid item xs={12} md={6} lg={4}>
            <Card sx={{ height: '100%', minHeight: 200, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: 6, border: '2px solid', borderColor: 'warning.main' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Assessment color="warning" sx={{ mr: 2, fontSize: 60 }} />
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>Por Aprobar</Typography>
                </Box>
                <Typography variant="h2" color="warning.main" sx={{ fontWeight: 'bold' }}>
                  {pendingForApproval}
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ mt: 1 }}>
                  Reportes de equipo pendientes
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Total Reportes (para todos) */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ height: '100%', minHeight: 180, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Assignment color="primary" sx={{ mr: 2, fontSize: 50 }} />
                <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Total Reportes</Typography>
              </Box>
              <Typography variant="h3" color="primary.main" sx={{ fontWeight: 'bold' }}>
                {myReports.length}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                Histórico total acumulado
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Segunda Fila de Estadísticas */}
      {isProfesional && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Assignment color="action" sx={{ mr: 1 }} />
                  <Typography variant="h6">Borradores</Typography>
                </Box>
                <Typography variant="h4">
                  {myDraftReports}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Sin enviar
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Cancel color="error" sx={{ mr: 1 }} />
                  <Typography variant="h6">Rechazados</Typography>
                </Box>
                <Typography variant="h4" color="error.main">
                  {myRejectedReports}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Requieren corrección
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Acciones Rápidas */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Acciones Rápidas
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              {isProfesional && (
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => navigate('/time-reports/new')}
                  startIcon={<Assignment />}
                >
                  Crear Nuevo Reporte
                </Button>
              )}
              {isProfesional && (
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => navigate('/time-reports')}
                  startIcon={<Assessment />}
                >
                  Ver Mis Reportes
                </Button>
              )}
              {isDirector && (
                <Button
                  variant="contained"
                  color="warning"
                  fullWidth
                  onClick={() => navigate('/approvals')}
                  startIcon={<CheckCircle />}
                >
                  Revisar Aprobaciones ({pendingForApproval})
                </Button>
              )}
              {isContabilidad && (
                <Button
                  variant="contained"
                  color="success"
                  fullWidth
                  onClick={() => navigate('/consolidation')}
                  startIcon={<People />}
                >
                  Consolidación Contable
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Reportes Recientes */}
        {isProfesional && recentReports.length > 0 && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Reportes Recientes
              </Typography>
              <List>
                {recentReports.map((report, index) => (
                  <Box key={report.id}>
                    <ListItem>
                      <ListItemIcon>
                        <Assignment color="action" />
                      </ListItemIcon>
                      <ListItemText
                        primary={formatDateReadable(report.reportDate)}
                        secondary={
                          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                            <Chip
                              label={report.status}
                              size="small"
                              color={
                                report.status === 'APROBADO' ? 'success' :
                                  report.status === 'ENVIADO' ? 'primary' :
                                    report.status === 'RECHAZADO' ? 'error' : 'default'
                              }
                            />
                            <Typography variant="caption" color="text.secondary">
                              {formatHours(report.totalHours)}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < recentReports.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
              <Button
                variant="text"
                fullWidth
                onClick={() => navigate('/time-reports')}
                sx={{ mt: 2 }}
              >
                Ver Todos los Reportes
              </Button>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Mensajes Informativos */}
      <Box>
        {isProfesional && myPendingReports > 0 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Tienes {myPendingReports} reporte{myPendingReports > 1 ? 's' : ''} pendiente{myPendingReports > 1 ? 's' : ''} de aprobación.
          </Alert>
        )}

        {isProfesional && myRejectedReports > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Tienes {myRejectedReports} reporte{myRejectedReports > 1 ? 's' : ''} rechazado{myRejectedReports > 1 ? 's' : ''} que requiere corrección.
            <Button
              size="small"
              onClick={() => navigate('/time-reports')}
              sx={{ ml: 2 }}
            >
              Ver Reportes
            </Button>
          </Alert>
        )}

        {isDirector && pendingForApproval > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Tienes {pendingForApproval} reporte{pendingForApproval > 1 ? 's' : ''} pendiente{pendingForApproval > 1 ? 's' : ''} de aprobación de tu equipo.
            <Button
              size="small"
              onClick={() => navigate('/approvals')}
              sx={{ ml: 2 }}
            >
              Revisar Ahora
            </Button>
          </Alert>
        )}

        {isContabilidad && (
          <Alert severity="info">
            Puedes acceder a la consolidación para generar reportes contables y archivos para nómina.
            <Button
              size="small"
              onClick={() => navigate('/consolidation')}
              sx={{ ml: 2 }}
            >
              Ir a Consolidación
            </Button>
          </Alert>
        )}

        {isProfesional && myDraftReports > 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Tienes {myDraftReports} reporte{myDraftReports > 1 ? 's' : ''} en borrador. Completa y envía para aprobación.
          </Alert>
        )}
      </Box>
    </Box>
  )
}

export default Dashboard
