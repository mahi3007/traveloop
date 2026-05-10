import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './providers/AuthProvider'
import ToastProvider from './providers/ToastProvider'
import AppRouter from './routes/AppRouter'

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  )
}
