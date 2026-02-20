import { useState, useEffect } from 'react'
import {
    Typography,
    Box,
    Paper,
    Tabs,
    Tab,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Alert,
    CircularProgress
} from '@mui/material'
import {
    Add as AddIcon,
    Business as BusinessIcon,
    FolderSpecial as FolderIcon,
    People as PeopleIcon,
    SupervisorAccount as DirectorIcon
} from '@mui/icons-material'
import { projectsApi, centersCostApi, usersApi } from '../services/api'
import type { Project, CenterCost } from '../types'

interface UserAdmin {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    employeeId?: string;
    isActive: boolean;
    roles: string[];
    director?: {
        id: string;
        name: string;
    } | null;
}


interface TabPanelProps {
    children?: React.ReactNode
    index: number
    value: number
}

const TabPanel = (props: TabPanelProps) => {
    const { children, value, index, ...other } = props
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    )
}

const AdminManagement = () => {
    const [tabValue, setTabValue] = useState(0)
    const [projects, setProjects] = useState<Project[]>([])
    const [centers, setCenters] = useState<CenterCost[]>([])
    const [users, setUsers] = useState<UserAdmin[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Estados para diálogos
    const [openProjectDialog, setOpenProjectDialog] = useState(false)
    const [openCenterDialog, setOpenCenterDialog] = useState(false)
    const [openHierarchyDialog, setOpenHierarchyDialog] = useState(false)
    const [openUserDialog, setOpenUserDialog] = useState(false)

    // Usuario seleccionado para jerarquía
    const [selectedUserForHierarchy, setSelectedUserForHierarchy] = useState<UserAdmin | null>(null)
    const [selectedDirectorId, setSelectedDirectorId] = useState('')


    // Estados para formularios
    const [newProject, setNewProject] = useState({
        code: '',
        name: '',
        description: '',
        center_cost_id: '',
        start_date: '',
        end_date: ''
    })
    const [newCenter, setNewCenter] = useState({
        code: '',
        name: '',
        description: ''
    })
    const [newUser, setNewUser] = useState({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        employeeId: '',
        roles: ['PROFESIONAL'] as string[]
    })

    const loadData = async () => {
        try {
            setLoading(true)
            const [projData, centerData, userData] = await Promise.all([
                projectsApi.getAll(),
                centersCostApi.getAll(),
                usersApi.getUsers()
            ])
            setProjects(projData)
            setCenters(centerData)
            setUsers(userData)
        } catch (err: any) {
            setError('Error al cargar datos administrativos')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    const handleCreateProject = async () => {
        try {
            if (!newProject.code || !newProject.name || !newProject.center_cost_id) {
                alert('Favor completar los campos obligatorios (*)')
                return
            }
            await projectsApi.create(newProject)
            setOpenProjectDialog(false)
            loadData()
            setNewProject({ code: '', name: '', description: '', center_cost_id: '', start_date: '', end_date: '' })
        } catch (err: any) {
            alert('Error al crear proyecto: ' + (err.response?.data?.error?.message || err.message))
        }
    }

    const handleCreateCenter = async () => {
        try {
            if (!newCenter.code || !newCenter.name) {
                alert('Favor completar los campos obligatorios (*)')
                return
            }
            await centersCostApi.create(newCenter)
            setOpenCenterDialog(false)
            loadData()
            setNewCenter({ code: '', name: '', description: '' })
        } catch (err: any) {
            alert('Error al crear centro de costo: ' + (err.response?.data?.error?.message || err.message))
        }
    }

    const handleUpdateHierarchy = async () => {
        try {
            if (!selectedUserForHierarchy) return
            await usersApi.updateHierarchy(selectedUserForHierarchy.id, selectedDirectorId || null)
            setOpenHierarchyDialog(false)
            loadData()
            alert('Jerarquía actualizada exitosamente')
        } catch (err: any) {
            alert('Error al actualizar jerarquía: ' + (err.response?.data?.error?.message || err.message))
        }
    }

    const handleCreateUser = async () => {
        try {
            if (!newUser.email || !newUser.password || !newUser.firstName || !newUser.lastName || newUser.roles.length === 0) {
                alert('Favor completar los campos obligatorios (*)')
                return
            }
            await usersApi.create(newUser)
            setOpenUserDialog(false)
            loadData()
            setNewUser({ email: '', password: '', firstName: '', lastName: '', employeeId: '', roles: ['PROFESIONAL'] })
            alert('Usuario creado exitosamente')
        } catch (err: any) {
            alert('Error al crear usuario: ' + (err.response?.data?.error?.message || err.message))
        }
    }


    const openHierarchyEdit = (user: UserAdmin) => {
        setSelectedUserForHierarchy(user)
        setSelectedDirectorId(user.director?.id || '')
        setOpenHierarchyDialog(true)
    }


    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 10 }}><CircularProgress /></Box>

    return (
        <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
                Administración del Sistema
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Paper sx={{ width: '100%', mb: 4 }}>
                <Tabs
                    value={tabValue}
                    onChange={(_, newValue) => setTabValue(newValue)}
                    indicatorColor="primary"
                    textColor="primary"
                    centered
                >
                    <Tab icon={<BusinessIcon />} label="Centros de Costo" sx={{ minWidth: 150 }} />
                    <Tab icon={<FolderIcon />} label="Proyectos" sx={{ minWidth: 150 }} />
                    <Tab icon={<PeopleIcon />} label="Personal" sx={{ minWidth: 150 }} />
                </Tabs>


                {/* CENTROS DE COSTO */}
                <TabPanel value={tabValue} index={0}>
                    <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="h6">Configuración de Centros de Costo</Typography>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setOpenCenterDialog(true)}
                        >
                            Nuevo Centro
                        </Button>
                    </Box>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Código (Letras)</TableCell>
                                    <TableCell>Nombre</TableCell>
                                    <TableCell>Descripción</TableCell>
                                    <TableCell>Estado</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {centers.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell sx={{ fontWeight: 'bold' }}>{c.code}</TableCell>
                                        <TableCell>{c.name}</TableCell>
                                        <TableCell>{c.description || '-'}</TableCell>
                                        <TableCell>{c.isActive ? 'Activo' : 'Inactivo'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </TabPanel>

                {/* PROYECTOS */}
                <TabPanel value={tabValue} index={1}>
                    <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="h6">Configuración de Proyectos</Typography>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<AddIcon />}
                            onClick={() => setOpenProjectDialog(true)}
                        >
                            Nuevo Proyecto
                        </Button>
                    </Box>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Código (Consecutivo)</TableCell>
                                    <TableCell>Nombre</TableCell>
                                    <TableCell>Vínculo C.Costo</TableCell>
                                    <TableCell>Vigencia</TableCell>
                                    <TableCell>Estado</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {projects.map((p) => {
                                    const center = centers.find(c => c.id === p.centerCostId)
                                    return (
                                        <TableRow key={p.id}>
                                            <TableCell sx={{ fontWeight: 'bold' }}>{p.code}</TableCell>
                                            <TableCell>{p.name}</TableCell>
                                            <TableCell>{center ? `${center.code} - ${center.name}` : 'N/A'}</TableCell>
                                            <TableCell>{p.startDate ? new Date(p.startDate).toLocaleDateString() : 'N/A'}</TableCell>
                                            <TableCell>{p.isActive ? 'Activo' : 'Inactivo'}</TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </TabPanel>

                {/* PERSONAL / USUARIOS */}
                <TabPanel value={tabValue} index={2}>
                    <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                            <Typography variant="h6">Gestión de Personal y Jerarquías</Typography>
                            <Typography variant="body2" color="text.secondary">
                                Administre los usuarios del sistema y sus relaciones de aprobación.
                            </Typography>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setOpenUserDialog(true)}
                        >
                            Nuevo Usuario
                        </Button>
                    </Box>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Nombre</TableCell>
                                    <TableCell>Email / ID</TableCell>
                                    <TableCell>Roles</TableCell>
                                    <TableCell>Director Asignado</TableCell>
                                    <TableCell align="right">Acciones</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {users.map((u) => (
                                    <TableRow key={u.id} hover>
                                        <TableCell sx={{ fontWeight: 'bold' }}>{u.firstName} {u.lastName}</TableCell>
                                        <TableCell>
                                            {u.email}
                                            {u.employeeId && <Typography variant="caption" display="block">{u.employeeId}</Typography>}
                                        </TableCell>
                                        <TableCell>
                                            {u.roles.join(', ')}
                                        </TableCell>
                                        <TableCell>
                                            {u.director ? (
                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                    <DirectorIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
                                                    {u.director.name}
                                                </Box>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                                    Sin director
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                startIcon={<DirectorIcon />}
                                                onClick={() => openHierarchyEdit(u)}
                                                disabled={u.roles.includes('ADMINISTRADOR')}
                                            >
                                                Asignar Director
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </TabPanel>
            </Paper>


            {/* DIALOGO NUEVO CENTRO */}
            <Dialog open={openCenterDialog} onClose={() => setOpenCenterDialog(false)} fullWidth maxWidth="sm">
                <DialogTitle>Crear Nuevo Centro de Costo</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Código (Ej: OID26)*"
                            fullWidth
                            value={newCenter.code}
                            onChange={(e) => setNewCenter({ ...newCenter, code: e.target.value })}
                        />
                        <TextField
                            label="Nombre*"
                            fullWidth
                            value={newCenter.name}
                            onChange={(e) => setNewCenter({ ...newCenter, name: e.target.value })}
                        />
                        <TextField
                            label="Descripción"
                            fullWidth
                            multiline
                            rows={2}
                            value={newCenter.description}
                            onChange={(e) => setNewCenter({ ...newCenter, description: e.target.value })}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenCenterDialog(false)}>Cancelar</Button>
                    <Button onClick={handleCreateCenter} variant="contained">Guardar</Button>
                </DialogActions>
            </Dialog>

            {/* DIALOGO NUEVO PROYECTO */}
            <Dialog open={openProjectDialog} onClose={() => setOpenProjectDialog(false)} fullWidth maxWidth="sm">
                <DialogTitle>Crear Nuevo Proyecto</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            select
                            label="Asociar a Centro de Costo*"
                            fullWidth
                            value={newProject.center_cost_id}
                            onChange={(e) => setNewProject({ ...newProject, center_cost_id: e.target.value })}
                        >
                            {centers.map((c) => (
                                <MenuItem key={c.id} value={c.id}>
                                    {c.code} - {c.name}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            label="Código de Proyecto (Ej: OID26001)*"
                            fullWidth
                            value={newProject.code}
                            onChange={(e) => setNewProject({ ...newProject, code: e.target.value })}
                            helperText="Código alfanumérico único"
                        />
                        <TextField
                            label="Nombre del Proyecto*"
                            fullWidth
                            value={newProject.name}
                            onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                        />
                        <TextField
                            label="Descripción"
                            fullWidth
                            multiline
                            rows={2}
                            value={newProject.description}
                            onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                        />
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                label="Fecha Inicio"
                                type="date"
                                InputLabelProps={{ shrink: true }}
                                fullWidth
                                value={newProject.start_date}
                                onChange={(e) => setNewProject({ ...newProject, start_date: e.target.value })}
                            />
                            <TextField
                                label="Fecha Fin"
                                type="date"
                                InputLabelProps={{ shrink: true }}
                                fullWidth
                                value={newProject.end_date}
                                onChange={(e) => setNewProject({ ...newProject, end_date: e.target.value })}
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenProjectDialog(false)}>Cancelar</Button>
                    <Button onClick={handleCreateProject} variant="contained">Crear Proyecto</Button>
                </DialogActions>
            </Dialog>

            {/* DIALOGO EDITAR JERARQUIA */}
            <Dialog open={openHierarchyDialog} onClose={() => setOpenHierarchyDialog(false)} fullWidth maxWidth="sm">
                <DialogTitle>Asignar Director de Aprobación</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <Typography variant="body1">
                            Seleccione quién será el encargado de aprobar los reportes de <strong>{selectedUserForHierarchy?.firstName} {selectedUserForHierarchy?.lastName}</strong>.
                        </Typography>

                        <TextField
                            select
                            fullWidth
                            label="Director Responsable"
                            value={selectedDirectorId}
                            onChange={(e) => setSelectedDirectorId(e.target.value)}
                        >
                            <MenuItem value="">
                                <em>Ninguno (Sin asignar)</em>
                            </MenuItem>
                            {users
                                .filter(u => u.roles.includes('DIRECTOR') || u.roles.includes('ADMINISTRADOR'))
                                .filter(u => u.id !== selectedUserForHierarchy?.id)
                                .map((u) => (
                                    <MenuItem key={u.id} value={u.id}>
                                        {u.firstName} {u.lastName} ({u.email})
                                    </MenuItem>
                                ))
                            }
                        </TextField>

                        <Alert severity="info">
                            Los directores y administradores pueden aprobar reportes de tiempo de los empleados a su cargo.
                        </Alert>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenHierarchyDialog(false)}>Cancelar</Button>
                    <Button onClick={handleUpdateHierarchy} variant="contained" color="primary">Actualizar Jerarquía</Button>
                </DialogActions>
            </Dialog>

            {/* DIALOGO NUEVO USUARIO */}
            <Dialog open={openUserDialog} onClose={() => setOpenUserDialog(false)} fullWidth maxWidth="sm">
                <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                label="Nombre*"
                                fullWidth
                                value={newUser.firstName}
                                onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                            />
                            <TextField
                                label="Apellidos*"
                                fullWidth
                                value={newUser.lastName}
                                onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                            />
                        </Box>
                        <TextField
                            label="Email*"
                            fullWidth
                            type="email"
                            value={newUser.email}
                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        />
                        <TextField
                            label="Contraseña*"
                            fullWidth
                            type="password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        />
                        <TextField
                            label="ID de Empleado (Opcional)"
                            fullWidth
                            value={newUser.employeeId}
                            onChange={(e) => setNewUser({ ...newUser, employeeId: e.target.value })}
                        />
                        <TextField
                            select
                            label="Roles*"
                            fullWidth
                            SelectProps={{
                                multiple: true,
                                value: newUser.roles,
                                onChange: (e: any) => setNewUser({ ...newUser, roles: e.target.value })
                            }}
                        >
                            <MenuItem value="PROFESIONAL">PROFESIONAL</MenuItem>
                            <MenuItem value="DIRECTOR">DIRECTOR</MenuItem>
                            <MenuItem value="CONTABILIDAD">CONTABILIDAD</MenuItem>
                            <MenuItem value="ADMINISTRADOR">ADMINISTRADOR</MenuItem>
                        </TextField>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenUserDialog(false)}>Cancelar</Button>
                    <Button onClick={handleCreateUser} variant="contained">Crear Usuario</Button>
                </DialogActions>
            </Dialog>
        </Box>


    )
}

export default AdminManagement
