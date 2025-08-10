import React, { useState, useContext, useCallback } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  TextField,
  Button,
  CircularProgress,
  Snackbar,
  Alert
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import RecipeCard from '../components/dashboard/RecipeCard';
import RecipeContext from '../contexts/RecipeContext';
import { fetchRecipesSync } from '../services/gemmaService';

const BrowsePage = () => {
  const { t, i18n } = useTranslation();
  const { activeRecipes, addToActiveRecipes } = useContext(RecipeContext);
  const [loading, setLoading] = useState(false); // Cambiado a false inicialmente
  const [displayedRecipes, setDisplayedRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [hasSearched, setHasSearched] = useState(false); // Nuevo estado para controlar si se ha realizado una búsqueda

  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  // Cargar recetas con manejo de paginación
  const loadRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const requestData = searchTerm 
        ? {
            foods: searchTerm.split(' ').filter(word => word.trim() !== ''),
            budget: "",
            time: "",
            condition: "",
            preference: "",
            people: 1,
            plan_type: "single",
            meal_type: "",
            region: "",
            language: i18n.language
          }
        : {
            foods: [],
            budget: "",
            time: "",
            condition: "",
            preference: "",
            people: 1,
            plan_type: "single",
            meal_type: "",
            region: "",
            language: i18n.language
          };

      const recetas = await fetchRecipesSync(requestData, { language: i18n.language });

      const filtered = recetas.filter(r => !activeRecipes.some(a => a.id === r.id));
      setDisplayedRecipes(filtered);
    } catch (error) {
      console.error("Error:", error);
      setSnackbar({
        open: true,
        message: t('error_loading_recipes'),
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  }, [activeRecipes, i18n.language, searchTerm, t]);

  // Manejar activación de receta
  const handleActivateRecipe = async (recipe) => {
    try {
      await addToActiveRecipes(recipe);
      setDisplayedRecipes(prev => prev.filter(r => r.id !== recipe.id));
      setSnackbar({
        open: true,
        message: t('recipe_activated'),
        severity: 'success'
      });
    } catch (error) {
      console.error('Error activando receta:', error);
      setSnackbar({
        open: true,
        message: t('error_activating_recipe'),
        severity: 'error'
      });
    }
  };

  // Manejar búsqueda al presionar el botón
  const handleSearch = () => {
    if (searchTerm.trim() === '') return;
    
    setHasSearched(true);
    setPage(1);
    loadRecipes();
  };

  // Manejar cambio en el campo de búsqueda
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Manejar tecla Enter en el campo de búsqueda
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && searchTerm.trim() !== '') {
      handleSearch();
    }
  };

  // Cargar más recetas
  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadRecipes();
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        {t('browse_recipes')}
      </Typography>

      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <TextField
          label={t('search_recipes')}
          variant="outlined"
          fullWidth
          value={searchTerm}
          onChange={handleSearchChange}
          onKeyPress={handleKeyPress}
          disabled={loading}
        />
        <Button 
          variant="contained" 
          onClick={handleSearch}
          disabled={loading || searchTerm.trim() === ''}
          sx={{ minWidth: 120 }}
        >
          {t('search')}
        </Button>
      </Box>

      {!hasSearched ? (
        <Typography variant="body1" sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
          {t('enter_search_terms')}
        </Typography>
      ) : loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : displayedRecipes.length === 0 ? (
        <Typography variant="body1" sx={{ textAlign: 'center', py: 4 }}>
          {t('no_recipes_found')}
        </Typography>
      ) : (
        <>
          <Grid container spacing={3}>
            {displayedRecipes.map(recipe => (
              <Grid item key={recipe.id} sx={{ flex: { xs: '1 1 100%', sm: '1 1 50%', md: '1 1 33%', lg: '1 1 25%' } }}>
                <RecipeCard
                  recipe={recipe}
                  isActive={false}
                  isBrowse={true}
                  onActivate={() => handleActivateRecipe(recipe)}
                />
              </Grid>
            ))}
          </Grid>

          {hasMore && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Button
                variant="outlined"
                onClick={handleLoadMore}
                disabled={loading}
                startIcon={loading && <CircularProgress size={20} />}
              >
                {t('load_other')}
              </Button>
            </Box>
          )}
        </>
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

export default BrowsePage;