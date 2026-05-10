import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './providers/AuthProvider'
import ItineraryProvider from './providers/ItineraryProvider'
import ToastProvider from './providers/ToastProvider'
import AppRouter from './routes/AppRouter'

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ItineraryProvider>
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </ItineraryProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
