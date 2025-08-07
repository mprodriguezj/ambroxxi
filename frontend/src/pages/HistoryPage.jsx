import React, { useContext, useState } from 'react';
import { 
  Container, 
  Grid, 
  Typography, 
  Tabs, 
  Tab, 
  Box,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import RecipeContext from '../contexts/RecipeContext';
import RecipeCard from '../components/dashboard/RecipeCard';

const HistoryPage = () => {
  const { t } = useTranslation();
  const { historyRecipes, setHistoryRecipes, toggleFavorite, removeRecipe, addToActiveRecipes } = useContext(RecipeContext);
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [snackbar, setSnackbar] = useState({  // Estado para el Snackbar
    open: false,
    message: '',
    severity: 'success'
  });

  const handleReactivate = async (recipe) => {
    try {
      // Eliminar la receta de historyRecipes antes de agregarla a activeRecipes
      setHistoryRecipes(prev => prev.filter(r => r.id !== recipe.id));

      // Llamar a la función addToActiveRecipes para reactivar la receta
      await addToActiveRecipes(recipe); // Llamada a la nueva función de activación

      setSnackbar({
        open: true,
        message: t('recipe_reactivated'),
        severity: 'success'
      });
    } catch (error) {
      console.error('Reactivation error:', error);
      setSnackbar({
        open: true,
        message: error.includes('already') 
          ? t('error_recipe_exists', { nombre: recipe.nombre })
          : t('error_reactivating_recipe'),
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const filteredRecipes = historyRecipes
    .filter(recipe => {
      const matchesSearch = recipe.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            recipe.descripcion?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesTab = tabValue === 0 || 
                         (tabValue === 1 && recipe.completed) || 
                         (tabValue === 2 && !recipe.completed);
      const matchesFavorites = !favoritesOnly || recipe.isFavorite;
      return matchesSearch && matchesTab && matchesFavorites;
    })
    .sort((a, b) => {
      const dateA = new Date(a.completedDate || a.addedDate);
      const dateB = new Date(b.completedDate || b.addedDate);
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

  return (
    <Container maxWidth="lg" sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      flexGrow: 1,
      py: 4 
    }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        {t('history')}
      </Typography>
      
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' }, 
        justifyContent: 'space-between', 
        mb: 3, 
        gap: 2 
      }}>
        <Tabs 
          value={tabValue} 
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ maxWidth: '100%' }}
        >
          <Tab label={t('all')} />
          <Tab label={t('completed')} />
          <Tab label={t('not_completed')} />
        </Tabs>
        
        <Box sx={{ 
          display: 'flex', 
          gap: 2, 
          flexWrap: 'wrap',
          justifyContent: { xs: 'flex-start', sm: 'flex-end' } 
        }}>
          <TextField
            label={t('search')}
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ minWidth: 150 }}
          />
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('sort_by')}</InputLabel>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              label={t('sort_by')}
            >
              <MenuItem value="newest">{t('newest')}</MenuItem>
              <MenuItem value="oldest">{t('oldest')}</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>{t('favorites')}</InputLabel>
            <Select
              value={favoritesOnly}
              onChange={(e) => setFavoritesOnly(e.target.value === 'true')}
              label={t('favorites')}
            >
              <MenuItem value={'false'}>{t('all')}</MenuItem>
              <MenuItem value={'true'}>{t('favorites_only')}</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>
      
      {filteredRecipes.length === 0 ? (
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'center',
          flexGrow: 1,
          textAlign: 'center',
          py: 10
        }}>
          <Typography variant="h5" sx={{ mb: 2 }}>
            {t('no_history_recipes_title')}
          </Typography>
          <Typography variant="body1">
            {t('no_history_recipes_description')}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3} sx={{ flexGrow: 1 }}>
          {filteredRecipes.map(recipe => (
            <Grid item key={recipe.id} sx={{ flex: { xs: '1 1 100%', sm: '1 1 50%', md: '1 1 33%', lg: '1 1 25%' } }}>
              <RecipeCard 
                recipe={recipe}
                isActive={false}
                isBrowse={false}
                onFavorite={() => toggleFavorite(recipe.id)}
                onRemove={removeRecipe}
                onActivate={(recipe) => handleReactivate(recipe)}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          severity={snackbar.severity}
          onClose={handleCloseSnackbar}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default HistoryPage;