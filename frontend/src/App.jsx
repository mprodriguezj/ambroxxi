import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RecipeProvider } from './contexts/RecipeProvider';
import HomePage from './pages/HomePage';
import HistoryPage from './pages/HistoryPage';
import BrowsePage from './pages/BrowsePage'; // Nueva página
import { AppBar, Toolbar, Button, Container, CssBaseline, Box } from '@mui/material';
import LanguageSelector from './components/ui/LanguageSelector';

function App() {
  const { t } = useTranslation();

  return (
    <RecipeProvider>
      <Router>
        <CssBaseline />
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <AppBar position="static">
            <Toolbar sx={{ 
              display: 'flex', 
              flexWrap: 'wrap',
              justifyContent: 'space-between'
            }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button color="inherit" component={Link} to="/">
                  {t('active_recipes')}
                </Button>
                <Button color="inherit" component={Link} to="/history">
                  {t('history')}
                </Button>
                <Button color="inherit" component={Link} to="/browse">
                  {t('browse_recipes')}
                </Button>
              </Box>
              <LanguageSelector />
            </Toolbar>
          </AppBar>
          
          <Box component="main" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/browse" element={<BrowsePage />} />
            </Routes>
          </Box>
        </Box>
      </Router>
    </RecipeProvider>
  );
}

export default App;