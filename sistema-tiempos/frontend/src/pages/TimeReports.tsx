import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Alert,
  CircularProgress
} from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Send as SendIcon,
  Visibility as ViewIcon
} from '@mui/icons-material'
import { useTimeReports } from '../hooks/useTimeReports'
import { StatusBadge } from '../components/StatusBadge'
import { format } from 'date-fns'
import type { TimeReport } from '../types'
import { timeReportsApi } from '../services/api'

const TimeReports = () => {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState<string>('')
  const { reports, loading, error, refetch } = useTimeReports({
    status: statusFilter || undefined
  })
  const [selectedReport, setSelectedReport] = useState<TimeReport | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [sending, setSending] = useState<string | null>(null)

  const handleViewReport = (report: TimeReport) => {
    setSelectedReport(report)
    setViewDialogOpen(true)
  }

  const handleSendForApproval = async (id: string) => {
    if (!window.confirm('¿Está seguro de enviar este reporte a aprobación? No podrá editarlo después.')) {
      return
    }
    
    try {
      setSending(id)
      await timeReportsApi.sendForApproval(id)
      await refetch()
      alert('Reporte enviado exitosamente')
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.error?.message || 'Error al enviar reporte'}`)
    } finally {
      setSending(null)
    }
  }

  const canEdit = (report: TimeReport) => {
    return report.status === 'BORRADOR' || report.status === 'RECHAZADO'
  }

  const canSend = (report: TimeReport) => {
    return report.status === 'BORRADOR'
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Alert severity="error">
        Error al cargar reportes: {error.message}
      </Alert>
    )
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Mis Reportes de Tiempo
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/time-reports/new')}
        >
          Nuevo Reporte
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Chip
          label="Todos"
          onClick={() => setStatusFilter('')}
          color={statusFilter === '' ? 'primary' : 'default'}
          sx={{ mr: 1 }}
        />
        <Chip
          label="Borrador"
          onClick={() => setStatusFilter('BORRADOR')}
          color={statusFilter === 'BORRADOR' ? 'primary' : 'default'}
          sx={{ mr: 1 }}
        />
        <Chip
          label="Enviados"
          onClick={() => setStatusFilter('ENVIADO')}
          color={statusFilter === 'ENVIADO' ? 'primary' : 'default'}
          sx={{ mr: 1 }}
        />
        <Chip
          label="Aprobados"
          onClick={() => setStatusFilter('APROBADO')}
          color={statusFilter === 'APROBADO' ? 'primary' : 'default'}
          sx={{ mr: 1 }}
        />
        <Chip
          label="Rechazados"
          onClick={() => setStatusFilter('RECHAZADO')}
          color={statusFilter === 'RECHAZADO' ? 'primary' : 'default'}
        />
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Fecha</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Total Horas</TableCell>
              <TableCell>Proyectos</TableCell>
              <TableCell>Observaciones</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {reports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography color="text.secondary" sx={{ py: 4 }}>
                    No hay reportes registrados
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              reports.map((report) => (
                <TableRow key={report.id} hover>
                  <TableCell>
                    {format(new Date(report.reportDate), 'dd/MM/yyyy')}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={report.status} />
                  </TableCell>
                  <TableCell>{report.totalHours}h</TableCell>
                  <TableCell>
                    {report.details.length} {report.details.length === 1 ? 'proyecto' : 'proyectos'}
                  </TableCell>
                  <TableCell>
                    {report.observations ? (
                      <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                        {report.observations}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Sin observaciones
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleViewReport(report)}
                      title="Ver detalles"
                    >
                      <ViewIcon fontSize="small" />
                    </IconButton>
                    {canEdit(report) && (
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/time-reports/${report.id}/edit`)}
                        title="Editar"
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                    {canSend(report) && (
                      <IconButton
                        size="small"
                        onClick={() => handleSendForApproval(report.id)}
                        title="Enviar a aprobación"
                        color="primary"
                        disabled={sending === report.id}
                      >
                        {sending === report.id ? (
                          <CircularProgress size={16} />
                        ) : (
                          <SendIcon fontSize="small" />
                        )}
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog para ver detalles */}
      <Dialog
        open={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Detalles del Reporte - {selectedReport && format(new Date(selectedReport.reportDate), 'dd/MM/yyyy', { locale: es })}
        </DialogTitle>
        <DialogContent>
          {selectedReport && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Estado
                </Typography>
                <StatusBadge status={selectedReport.status} />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Total de Horas
                </Typography>
                <Typography variant="h6">{selectedReport.totalHours}h</Typography>
              </Grid>
              {selectedReport.observations && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Observaciones
                  </Typography>
                  <Typography variant="body1">{selectedReport.observations}</Typography>
                </Grid>
              )}
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  Detalle de Horas
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Proyecto</TableCell>
                        <TableCell>Centro de Costo</TableCell>
                        <TableCell>Tipo</TableCell>
                        <TableCell align="right">Horas</TableCell>
                        <TableCell align="right">Recargo</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedReport.details.map((detail) => (
                        <TableRow key={detail.id}>
                          <TableCell>{detail.project?.name || 'N/A'}</TableCell>
                          <TableCell>{detail.centerCost?.name || 'N/A'}</TableCell>
                          <TableCell>{detail.hourType}</TableCell>
                          <TableCell align="right">{detail.hours}h</TableCell>
                          <TableCell align="right">
                            {detail.recargoAmount > 0 && `$${detail.recargoAmount.toFixed(2)}`}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default TimeReports
