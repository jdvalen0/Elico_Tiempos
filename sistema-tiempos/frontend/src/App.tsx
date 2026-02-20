import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Box } from '@mui/material'
import { RootState } from './store/store'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import TimeReports from './pages/TimeReports'
import CreateTimeReport from './pages/CreateTimeReport'
import EditTimeReport from './pages/EditTimeReport'
import PendingApprovals from './pages/PendingApprovals'
import Consolidation from './pages/Consolidation'
import AdminManagement from './pages/AdminManagement'
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'

function App() {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="time-reports" element={<TimeReports />} />
          <Route path="time-reports/new" element={<CreateTimeReport />} />
          <Route path="time-reports/:id/edit" element={<EditTimeReport />} />
          <Route path="approvals" element={<PendingApprovals />} />
          <Route path="consolidation" element={<Consolidation />} />
          <Route path="admin" element={<AdminManagement />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Box>
  )
}

export default App
