import { useState } from 'react'
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Chip
} from '@mui/material'
import {
  Download as DownloadIcon,
  Assessment as AssessmentIcon,
  AccountBalance as AccountBalanceIcon,
  People as PeopleIcon,
  CalendarMonth as CalendarMonthIcon
} from '@mui/icons-material'
import { consolidationApi, projectsApi, centersCostApi } from '../services/api'
import { formatDateReadable, formatCurrency, formatHours } from '../utils/format'
import type { ConsolidationResult, Project, CenterCost } from '../types'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'

const Consolidation = () => {
  const [tabValue, setTabValue] = useState(0)
  const [startDate, setStartDate] = useState<Date | null>(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [endDate, setEndDate] = useState<Date | null>(new Date())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [centerCostData, setCenterCostData] = useState<ConsolidationResult[]>([])
  const [projectData, setProjectData] = useState<ConsolidationResult[]>([])
  const [employeeData, setEmployeeData] = useState<any[]>([])
  const [monthlyData, setMonthlyData] = useState<any>(null)

  const handleLoadConsolidation = async (type: 'center_cost' | 'project' | 'employee' | 'monthly') => {
    if (!startDate || !endDate) {
      setError('Debe seleccionar fechas de inicio y fin')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const start = startDate.toISOString().split('T')[0]
      const end = endDate.toISOString().split('T')[0]

      switch (type) {
        case 'center_cost':
          const ccData = await consolidationApi.byCenterCost(start, end)
          setCenterCostData(ccData)
          break
        case 'project':
          const pData = await consolidationApi.byProject(start, end)
          setProjectData(pData)
          break
        case 'employee':
          const eData = await consolidationApi.byEmployee(start, end)
          setEmployeeData(eData)
          break
        case 'monthly':
          const year = startDate.getFullYear()
          const month = startDate.getMonth() + 1
          const mData = await consolidationApi.generateMonthlyReport(year, month)
          setMonthlyData(mData)
          break
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Error al cargar consolidación')
    } finally {
      setLoading(false)
    }
  }

  const handleExportPayroll = async () => {
    if (!startDate || !endDate) {
      setError('Debe seleccionar fechas de inicio y fin')
      return
    }

    try {
      setLoading(true)
      const start = startDate.toISOString().split('T')[0]
      const end = endDate.toISOString().split('T')[0]
      
      const blob = await consolidationApi.generatePayrollFile(start, end, 'csv')
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `nomina_${start}_${end}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Error al exportar archivo')
    } finally {
      setLoading(false)
    }
  }

  const handleExportAccounting = async () => {
    if (!startDate || !endDate) {
      setError('Debe seleccionar fechas de inicio y fin')
      return
    }

    try {
      setLoading(true)
      const start = startDate.toISOString().split('T')[0]
      const end = endDate.toISOString().split('T')[0]
      
      const data = await consolidationApi.generateAccountingReport(start, end)
      
      // Convertir a JSON y descargar
      const jsonStr = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reporte_contable_${start}_${end}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Error al exportar reporte')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Consolidación Contable
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Consolide reportes aprobados por diferentes criterios y genere archivos para nómina y contabilidad
      </Typography>

      {/* Filtros de fecha */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Fecha Inicio"
                  value={startDate}
                  onChange={(newValue) => setStartDate(newValue)}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Fecha Fin"
                  value={endDate}
                  onChange={(newValue) => setEndDate(newValue)}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                variant="contained"
                fullWidth
                onClick={() => {
                  handleLoadConsolidation('center_cost')
                  handleLoadConsolidation('project')
                  handleLoadConsolidation('employee')
                }}
                disabled={loading || !startDate || !endDate}
              >
                {loading ? <CircularProgress size={24} /> : 'Cargar Consolidación'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Tabs para diferentes vistas */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Por Centro de Costo" icon={<AccountBalanceIcon />} />
          <Tab label="Por Proyecto" icon={<AssessmentIcon />} />
          <Tab label="Por Empleado" icon={<PeopleIcon />} />
          <Tab label="Reporte Mensual" icon={<CalendarMonthIcon />} />
        </Tabs>
      </Paper>

      {/* Exportación */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExportPayroll}
          disabled={loading || !startDate || !endDate}
        >
          Exportar para Nómina (CSV)
        </Button>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={handleExportAccounting}
          disabled={loading || !startDate || !endDate}
        >
          Exportar Reporte Contable (JSON)
        </Button>
      </Box>

      {/* Tab Panel: Por Centro de Costo */}
      {tabValue === 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Centro de Costo</TableCell>
                <TableCell>Tipo de Hora</TableCell>
                <TableCell align="right">Total Horas</TableCell>
                <TableCell align="right">Total Recargos</TableCell>
                <TableCell align="right">Total Costo</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {centerCostData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No hay datos. Seleccione fechas y haga clic en "Cargar Consolidación"
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                centerCostData.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {item.centerCostName || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.centerCostCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={item.hourType} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">{formatHours(parseFloat(item.totalHours.toString()))}</TableCell>
                    <TableCell align="right">{formatCurrency(parseFloat(item.totalRecargos.toString()))}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(
                        parseFloat(item.totalHours.toString()) + parseFloat(item.totalRecargos.toString())
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tab Panel: Por Proyecto */}
      {tabValue === 1 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Proyecto</TableCell>
                <TableCell>Tipo de Hora</TableCell>
                <TableCell align="right">Total Horas</TableCell>
                <TableCell align="right">Total Recargos</TableCell>
                <TableCell align="right">Total Costo</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projectData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No hay datos. Seleccione fechas y haga clic en "Cargar Consolidación"
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                projectData.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {item.projectName || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.projectCode}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={item.hourType} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">{formatHours(parseFloat(item.totalHours.toString()))}</TableCell>
                    <TableCell align="right">{formatCurrency(parseFloat(item.totalRecargos.toString()))}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(
                        parseFloat(item.totalHours.toString()) + parseFloat(item.totalRecargos.toString())
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tab Panel: Por Empleado */}
      {tabValue === 2 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Empleado</TableCell>
                <TableCell>Tipo de Hora</TableCell>
                <TableCell align="right">Horas</TableCell>
                <TableCell align="right">Recargos</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employeeData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      No hay datos. Seleccione fechas y haga clic en "Cargar Consolidación"
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                employeeData.flatMap((emp: any) =>
                  Object.entries(emp.byHourType || {}).map(([hourType, data]: [string, any]) => (
                    <TableRow key={`${emp.employeeId}-${hourType}`}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {emp.employeeName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {emp.employeeId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={hourType} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell align="right">{formatHours(data.hours)}</TableCell>
                      <TableCell align="right">{formatCurrency(data.recargos)}</TableCell>
                    </TableRow>
                  ))
                )
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tab Panel: Reporte Mensual */}
      {tabValue === 3 && (
        <Box>
          <Button
            variant="contained"
            onClick={() => {
              if (startDate) {
                handleLoadConsolidation('monthly')
              }
            }}
            disabled={loading || !startDate}
            sx={{ mb: 3 }}
          >
            Generar Reporte Mensual
          </Button>

          {monthlyData && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Resumen del Mes: {monthlyData.period.monthName}
                    </Typography>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                      <Grid item xs={12} sm={4}>
                        <Typography variant="body2" color="text.secondary">
                          Total Empleados
                        </Typography>
                        <Typography variant="h5">{monthlyData.summary.totalEmployees}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Typography variant="body2" color="text.secondary">
                          Total Horas
                        </Typography>
                        <Typography variant="h5">{formatHours(monthlyData.summary.totalHours)}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={4}>
                        <Typography variant="body2" color="text.secondary">
                          Total Recargos
                        </Typography>
                        <Typography variant="h5">{formatCurrency(monthlyData.summary.totalRecargos)}</Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </Box>
      )}
    </Box>
  )
}

export default Consolidation
