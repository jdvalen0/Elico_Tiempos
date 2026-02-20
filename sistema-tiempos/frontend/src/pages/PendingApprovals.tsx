import { useState } from 'react'
import {
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Grid
} from '@mui/material'
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Undo as ReturnIcon,
  Visibility as ViewIcon
} from '@mui/icons-material'
import { usePendingApprovals } from '../hooks/usePendingApprovals'
import { StatusBadge } from '../components/StatusBadge'
import { HourTypeBadge } from '../components/HourTypeBadge'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { TimeReport } from '../types'

const PendingApprovals = () => {
  const {
    pendingReports,
    loading,
    error,
    refetch,
    approve,
    reject,
    returnForCorrection
  } = usePendingApprovals()

  const [selectedReport, setSelectedReport] = useState<TimeReport | null>(null)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [actionDialogOpen, setActionDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'return' | null>(null)
  const [comment, setComment] = useState('')
  const [processing, setProcessing] = useState(false)

  const handleViewReport = (report: TimeReport) => {
    setSelectedReport(report)
    setViewDialogOpen(true)
  }

  const handleAction = (report: TimeReport, type: 'approve' | 'reject' | 'return') => {
    setSelectedReport(report)
    setActionType(type)
    setComment('')
    setActionDialogOpen(true)
  }

  const handleConfirmAction = async () => {
    if (!selectedReport) return

    if ((actionType === 'reject' || actionType === 'return') && !comment.trim()) {
      alert('Debe ingresar un comentario')
      return
    }

    try {
      setProcessing(true)

      switch (actionType) {
        case 'approve':
          await approve(selectedReport.id)
          alert('Reporte aprobado exitosamente')
          break
        case 'reject':
          await reject(selectedReport.id, comment)
          alert('Reporte rechazado')
          break
        case 'return':
          await returnForCorrection(selectedReport.id, comment)
          alert('Reporte devuelto para corrección')
          break
      }

      setActionDialogOpen(false)
      setComment('')
      await refetch()
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.error?.message || 'Error al procesar acción'}`)
    } finally {
      setProcessing(false)
    }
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
        Error al cargar aprobaciones: {error.message}
      </Alert>
    )
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Aprobaciones Pendientes
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Reportes de tu equipo pendientes de aprobación
      </Typography>

      {pendingReports.length === 0 ? (
        <Alert severity="info">
          No hay reportes pendientes de aprobación
        </Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ minWidth: 120 }}>Empleado</TableCell>
                <TableCell>Fecha</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Total Horas</TableCell>
                <TableCell>Proyectos</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {pendingReports.map((report) => (
                <TableRow key={report.id} hover>
                  <TableCell>
                    {report.user.firstName} {report.user.lastName}
                    {report.user.employeeId && (
                      <Typography variant="caption" display="block" color="text.secondary">
                        {report.user.employeeId}
                      </Typography>
                    )}
                  </TableCell>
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
                  <TableCell align="right">
                    <Button
                      size="small"
                      startIcon={<ViewIcon />}
                      onClick={() => handleViewReport(report)}
                      sx={{ mr: 1 }}
                    >
                      Ver
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      startIcon={<ApproveIcon />}
                      onClick={() => handleAction(report, 'approve')}
                      sx={{ mr: 1 }}
                    >
                      Aprobar
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<RejectIcon />}
                      onClick={() => handleAction(report, 'reject')}
                      sx={{ mr: 1 }}
                    >
                      Rechazar
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ReturnIcon />}
                      onClick={() => handleAction(report, 'return')}
                    >
                      Devolver
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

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
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Empleado
                </Typography>
                <Typography variant="body1">
                  {selectedReport.user.firstName} {selectedReport.user.lastName}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Estado
                </Typography>
                <StatusBadge status={selectedReport.status} />
              </Grid>
              <Grid item xs={12} sm={6}>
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
                          <TableCell>
                            <HourTypeBadge hourType={detail.hourType} />
                          </TableCell>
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

      {/* Dialog para acciones */}
      <Dialog
        open={actionDialogOpen}
        onClose={() => {
          setActionDialogOpen(false)
          setComment('')
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {actionType === 'approve' && 'Aprobar Reporte'}
          {actionType === 'reject' && 'Rechazar Reporte'}
          {actionType === 'return' && 'Devolver para Corrección'}
        </DialogTitle>
        <DialogContent>
          {selectedReport && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Reporte de: {selectedReport.user.firstName} {selectedReport.user.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Fecha: {format(new Date(selectedReport.reportDate), 'dd/MM/yyyy', { locale: es })}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Total horas: {selectedReport.totalHours}h
              </Typography>

              {(actionType === 'reject' || actionType === 'return') && (
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label={actionType === 'reject' ? 'Motivo del rechazo' : 'Comentarios'}
                  placeholder={
                    actionType === 'reject'
                      ? 'Ingrese el motivo por el cual rechaza este reporte...'
                      : 'Ingrese los comentarios para la corrección...'
                  }
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  helperText={
                    actionType === 'reject'
                      ? 'El motivo es obligatorio (mínimo 10 caracteres)'
                      : 'Los comentarios son obligatorios (mínimo 10 caracteres)'
                  }
                />
              )}

              {actionType === 'approve' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Al aprobar este reporte, se generará un hash digital y quedará bloqueado para edición.
                  El reporte estará disponible para contabilidad.
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setActionDialogOpen(false)
              setComment('')
            }}
            disabled={processing}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmAction}
            variant="contained"
            color={actionType === 'approve' ? 'success' : actionType === 'reject' ? 'error' : 'primary'}
            disabled={processing || ((actionType === 'reject' || actionType === 'return') && comment.trim().length < 10)}
          >
            {processing ? (
              <>
                <CircularProgress size={16} sx={{ mr: 1 }} />
                Procesando...
              </>
            ) : (
              <>
                {actionType === 'approve' && 'Aprobar'}
                {actionType === 'reject' && 'Rechazar'}
                {actionType === 'return' && 'Devolver'}
              </>
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default PendingApprovals
