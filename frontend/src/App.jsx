import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RecipeProvider } from './contexts/RecipeProvider';
import HomePage from './pages/HomePage';
import HistoryPage from './pages/HistoryPage';
import BrowsePage from './pages/BrowsePage';
import { AppBar, Toolbar, Button, Container, CssBaseline, Box } from '@mui/material';
import LanguageSelector from './components/ui/LanguageSelector';

// Componente para manejar el scroll al cambiar de ruta
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Selecciona el contenedor principal con scroll
    const mainContainer = document.querySelector('[role="main"]');
    if (mainContainer) {
      mainContainer.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}

function App() {
  const { t } = useTranslation();

  return (
    <RecipeProvider>
      <Router>
        <CssBaseline />
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          height: '100vh',
          overflow: 'hidden'
        }}>
          {/* AppBar fijo en la parte superior */}
          <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
            <Toolbar sx={{ 
              display: 'flex', 
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              '@media (max-width: 600px)': {
                flexDirection: 'column',
                gap: 1,
                py: 1
              }
            }}>
              <Box sx={{ 
                display: 'flex', 
                gap: 1,
                '@media (max-width: 600px)': {
                  flexWrap: 'wrap',
                  justifyContent: 'center'
                }
              }}>
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/"
                  onClick={() => {
                    const main = document.querySelector('[role="main"]');
                    if (main) main.scrollTo(0, 0);
                  }}
                >
                  {t('active_recipes')}
                </Button>
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/history"
                  onClick={() => {
                    const main = document.querySelector('[role="main"]');
                    if (main) main.scrollTo(0, 0);
                  }}
                >
                  {t('history')}
                </Button>
                <Button 
                  color="inherit" 
                  component={Link} 
                  to="/browse"
                  onClick={() => {
                    const main = document.querySelector('[role="main"]');
                    if (main) main.scrollTo(0, 0);
                  }}
                >
                  {t('browse_recipes')}
                </Button>
              </Box>
              <LanguageSelector />
            </Toolbar>
          </AppBar>

          {/* Contenido principal con scroll */}
          <Box 
            component="main" 
            role="main"
            sx={{ 
              flexGrow: 1,
              overflowY: 'auto',
              pt: '64px', // Altura del AppBar
              '@media (max-width: 600px)': {
                pt: '112px' // Altura mayor para móviles cuando el Toolbar se expande
              }
            }}
          >
            <ScrollToTop />
            <Container maxWidth={false} sx={{ 
              width: '100%',
              px: { xs: 2, sm: 3, md: 4 },
              py: 2
            }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/browse" element={<BrowsePage />} />
              </Routes>
            </Container>
          </Box>
        </Box>
      </Router>
    </RecipeProvider>
  );
}

export default App;