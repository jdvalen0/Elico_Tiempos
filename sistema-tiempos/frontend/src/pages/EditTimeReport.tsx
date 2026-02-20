import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  MenuItem,
  FormControl,
  Select,
  CircularProgress
} from '@mui/material'
import {
  Delete as DeleteIcon,
  Save as SaveIcon,
  Send as SendIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material'
import { timeReportsApi, projectsApi, centersCostApi } from '../services/api'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import type { Project, CenterCost, HourType, TimeReport } from '../types'

interface ReportDetail {
  id: string
  projectId: string
  centerCostId: string
  hourType: HourType
  hours: number
  startTime?: string
  endTime?: string
}

const EditTimeReport = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [report, setReport] = useState<TimeReport | null>(null)
  const [reportDate, setReportDate] = useState<Date | null>(null)
  const [observations, setObservations] = useState('')
  const [details, setDetails] = useState<ReportDetail[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [centersCost, setCentersCost] = useState<CenterCost[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      if (!id) {
        setError('ID de reporte no válido')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        
        // Cargar reporte
        const reportData = await timeReportsApi.getById(id)
        
        // Verificar que se puede editar
        if (reportData.status !== 'BORRADOR' && reportData.status !== 'RECHAZADO') {
          setError(`Este reporte no se puede editar. Estado actual: ${reportData.status}`)
          setLoading(false)
          return
        }

        setReport(reportData)
        setReportDate(new Date(reportData.reportDate))
        setObservations(reportData.observations || '')
        
        // Convertir detalles del reporte al formato del formulario
        const reportDetails: ReportDetail[] = reportData.details.map((detail, index) => ({
          id: detail.id || `detail-${index}`,
          projectId: detail.projectId,
          centerCostId: detail.centerCostId,
          hourType: detail.hourType,
          hours: detail.hours,
          startTime: detail.startTime || '',
          endTime: detail.endTime || ''
        }))
        
        setDetails(reportDetails.length > 0 ? reportDetails : [{
          id: '1',
          projectId: '',
          centerCostId: '',
          hourType: 'ORDINARIA',
          hours: 0,
          startTime: '',
          endTime: ''
        }])

        // Cargar proyectos y centros de costo
        const [projectsData, centersData] = await Promise.all([
          projectsApi.getAll(),
          centersCostApi.getAll()
        ])
        setProjects(projectsData.filter(p => p.isActive))
        setCentersCost(centersData.filter(c => c.isActive))
      } catch (err: any) {
        setError(err.response?.data?.error?.message || 'Error al cargar reporte')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [id])

  const handleAddDetail = () => {
    setDetails([
      ...details,
      {
        id: Date.now().toString(),
        projectId: '',
        centerCostId: '',
        hourType: 'ORDINARIA',
        hours: 0,
        startTime: '',
        endTime: ''
      }
    ])
  }

  const handleRemoveDetail = (detailId: string) => {
    if (details.length > 1) {
      setDetails(details.filter(d => d.id !== detailId))
    }
  }

  const handleDetailChange = (id: string, field: keyof ReportDetail, value: any) => {
    setDetails(
      details.map(d =>
        d.id === id ? { ...d, [field]: value } : d
      )
    )
  }

  const validateDetails = (): boolean => {
    for (const detail of details) {
      if (!detail.projectId || !detail.centerCostId || detail.hours <= 0) {
        return false
      }
    }
    return true
  }

  const handleSave = async (sendForApproval: boolean = false) => {
    if (!reportDate || !id) {
      setError('Datos incompletos')
      return
    }

    if (!validateDetails()) {
      setError('Todos los detalles deben tener proyecto, centro de costo y horas mayores a 0')
      return
    }

    try {
      setSaving(true)
      setError(null)

      const reportData = {
        reportDate: reportDate.toISOString().split('T')[0],
        observations: observations || undefined,
        details: details.map(d => ({
          projectId: d.projectId,
          centerCostId: d.centerCostId,
          hourType: d.hourType,
          hours: d.hours,
          startTime: d.startTime || undefined,
          endTime: d.endTime || undefined
        }))
      }

      await timeReportsApi.update(id, reportData)

      if (sendForApproval) {
        await timeReportsApi.sendForApproval(id)
        alert('Reporte actualizado y enviado a aprobación exitosamente')
      } else {
        alert('Reporte actualizado exitosamente')
      }

      navigate('/time-reports')
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Error al guardar reporte')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error && !report) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        <Button variant="contained" onClick={() => navigate('/time-reports')}>
          Volver a Reportes
        </Button>
      </Box>
    )
  }

  const hourTypes: HourType[] = [
    'ORDINARIA',
    'EXTRA_DIURNA',
    'EXTRA_NOCTURNA',
    'DOMINICAL',
    'FESTIVA',
    'EXTRA_DOMINICAL_FESTIVA'
  ]

  const hourTypeLabels: Record<HourType, string> = {
    ORDINARIA: 'Ordinaria',
    EXTRA_DIURNA: 'Extra Diurna',
    EXTRA_NOCTURNA: 'Extra Nocturna',
    DOMINICAL: 'Dominical',
    FESTIVA: 'Festiva',
    EXTRA_DOMINICAL_FESTIVA: 'Extra Dominical/Festiva'
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/time-reports')} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">
          Editar Reporte de Tiempo
        </Typography>
      </Box>

      {report && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Estado actual: <strong>{report.status}</strong>. Solo puedes editar reportes en estado BORRADOR o RECHAZADO.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Fecha del Reporte"
                value={reportDate}
                onChange={(newValue) => setReportDate(newValue)}
                slotProps={{ textField: { fullWidth: true, required: true } }}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Observaciones (Opcional)"
              multiline
              rows={3}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              placeholder="Ingrese observaciones adicionales sobre el reporte..."
            />
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Detalle de Horas</Typography>
              <Button
                variant="outlined"
                onClick={handleAddDetail}
                size="small"
              >
                Agregar Detalle
              </Button>
            </Box>

            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Proyecto</TableCell>
                    <TableCell>Centro de Costo</TableCell>
                    <TableCell>Tipo de Hora</TableCell>
                    <TableCell>Horas</TableCell>
                    <TableCell>Hora Inicio</TableCell>
                    <TableCell>Hora Fin</TableCell>
                    <TableCell align="right">Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {details.map((detail) => (
                    <TableRow key={detail.id}>
                      <TableCell>
                        <FormControl fullWidth size="small">
                          <Select
                            value={detail.projectId}
                            onChange={(e) => handleDetailChange(detail.id, 'projectId', e.target.value)}
                            required
                          >
                            {projects.map((project) => (
                              <MenuItem key={project.id} value={project.id}>
                                {project.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        <FormControl fullWidth size="small">
                          <Select
                            value={detail.centerCostId}
                            onChange={(e) => handleDetailChange(detail.id, 'centerCostId', e.target.value)}
                            required
                          >
                            {centersCost.map((center) => (
                              <MenuItem key={center.id} value={center.id}>
                                {center.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        <FormControl fullWidth size="small">
                          <Select
                            value={detail.hourType}
                            onChange={(e) => handleDetailChange(detail.id, 'hourType', e.target.value)}
                          >
                            {hourTypes.map((type) => (
                              <MenuItem key={type} value={type}>
                                {hourTypeLabels[type]}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          size="small"
                          value={detail.hours}
                          onChange={(e) => handleDetailChange(detail.id, 'hours', parseFloat(e.target.value) || 0)}
                          inputProps={{ min: 0, step: 0.25 }}
                          required
                          sx={{ width: 80 }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="time"
                          size="small"
                          value={detail.startTime}
                          onChange={(e) => handleDetailChange(detail.id, 'startTime', e.target.value)}
                          InputLabelProps={{ shrink: true }}
                          sx={{ width: 120 }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="time"
                          size="small"
                          value={detail.endTime}
                          onChange={(e) => handleDetailChange(detail.id, 'endTime', e.target.value)}
                          InputLabelProps={{ shrink: true }}
                          sx={{ width: 120 }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveDetail(detail.id)}
                          disabled={details.length === 1}
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Total de horas: {details.reduce((sum, d) => sum + d.hours, 0).toFixed(2)}h
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/time-reports')}
                disabled={saving}
              >
                Cancelar
              </Button>
              <Button
                variant="contained"
                startIcon={<SaveIcon />}
                onClick={() => handleSave(false)}
                disabled={saving}
              >
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={<SendIcon />}
                onClick={() => handleSave(true)}
                disabled={saving}
              >
                {saving ? 'Enviando...' : 'Guardar y Enviar'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  )
}

export default EditTimeReport
