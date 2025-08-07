import React, { useState, useEffect, useContext, useCallback } from 'react';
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
import { fetchRecipes } from '../services/gemmaService';

const BrowsePage = () => {
  const { t, i18n } = useTranslation();
  const { activeRecipes, addToActiveRecipes } = useContext(RecipeContext);
  const [loading, setLoading] = useState(true);
  const [displayedRecipes, setDisplayedRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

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
      const requestData = {
        foods: [],  // Array vacío
        budget: "", // String vacío
        time: "",   // String vacío
        condition: "",  // String vacío
        preference: "",  // String vacío
        people: 1,  // Valor por defecto
        plan_type: "single",  // Valor por defecto
        meal_type: "",  // String vacío
        region: "",  // String vacío
        language: i18n.language  // Obtener el idioma actual
      };

      const response = await fetchRecipes(requestData, { language: i18n.language });

      // Filtra las recetas activas, no mostrar las recetas que ya están en activeRecipes
      const filtered = response.filter(r => !activeRecipes.some(a => a.id === r.id));

      setDisplayedRecipes(filtered);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }, [activeRecipes, i18n.language]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  // Manejar activación de receta
  const handleActivateRecipe = async (recipe) => {
    try {
      await addToActiveRecipes(recipe);  // Asegúrate de que esta función actualiza el estado correctamente
      setDisplayedRecipes(prev => prev.filter(r => r.id !== recipe.id));  // Elimina la receta de la vista de "browse"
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

  // Manejar búsqueda
  const handleSearchChange = (e) => {
    const newSearch = e.target.value;
    setSearchTerm(newSearch);
    setPage(1);
    loadRecipes();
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

      <Box sx={{ mb: 3 }}>
        <TextField
          label={t('search_recipes')}
          variant="outlined"
          fullWidth
          value={searchTerm}
          onChange={handleSearchChange}
          disabled={loading}
        />
      </Box>

      {loading ? (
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