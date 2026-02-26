import { BrowserRouter as Router } from 'react-router-dom'
import { ThemeProvider } from '@/components/theme-provider'
import { SidebarConfigProvider } from '@/contexts/sidebar-context'
import { AppRouter } from '@/components/router/app-router'
import { useEffect } from 'react'
import { initGTM } from '@/utils/analytics'

// 1. Importas el Provider de Redux y tu archivo store
import { Provider } from 'react-redux'
import { store, persistor } from '@/app/store' // <-- IMPORTANTE: Ajusta esta ruta hacia donde tengas tu store.ts o store.js
// import.meta.env.VITE_BASENAME ||
const basename =  ''

function App() {
  // Initialize GTM on app load
  useEffect(() => {
    initGTM();
  }, []); 

  return (
    // 2. Envuelves todo el contenido con el Provider y le pasas el store
    <Provider store={store}>
      <div className="font-sans antialiased" style={{ fontFamily: 'var(--font-inter)' }}>
        <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
          <SidebarConfigProvider>
            <Router basename={basename}>
              <AppRouter />
            </Router>xº
          </SidebarConfigProvider>
        </ThemeProvider>
      </div>
    </Provider>
  )
}

export default App