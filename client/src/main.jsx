import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// 1. Bootstrap CSS FIRST
import 'bootstrap/dist/css/bootstrap.min.css'
// 2. Tailwind CSS SECOND
import './index.css'
// 3. MUI ThemeProvider (no CssBaseline — Bootstrap+Tailwind handle resets)
import FlasheraThemeProvider from './theme/ThemeProvider.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FlasheraThemeProvider>
      <App />
    </FlasheraThemeProvider>
  </React.StrictMode>,
)
