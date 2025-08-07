import React, { useState, useContext } from 'react';
import { Container, Grid, Button, Typography, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import RecipeContext from '../contexts/RecipeContext';
import RecipeCard from '../components/dashboard/RecipeCard';
import NewPlanModal from '../components/modals/NewPlanModal';
import { fetchRecipes } from '../services/gemmaService';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { 
    activeRecipes, 
    addActiveRecipe, 
    toggleFavorite,
    removeRecipe,
    moveToHistory, // Obtener la función desde el contexto
  } = useContext(RecipeContext);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGenerateRecipes = async (preferences) => {
    setLoading(true);
    try {
      const newRecipes = await fetchRecipes(preferences, { language: i18n.language });
      console.log('Recetas recibidas:', newRecipes);  // Verifica los datos de la respuesta
      newRecipes.forEach(recipe => {
        addActiveRecipe(recipe);  // Asegura que agregue y no reemplace
      });
    } catch (error) {
      console.error('Error generating recipes:', error);
      throw new Error(t('generation_error'));
    } finally {
      setLoading(false);
    }
  };

  const handleManualSearch = () => {
    navigate('/browse');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          {t('active_recipes')}
        </Typography>
        
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => setModalOpen(true)}
          disabled={loading}
          sx={{ mt: 1 }}
        >
          {t('create_new_plan')}
        </Button>
      </Box>

      <NewPlanModal 
        open={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onGenerate={handleGenerateRecipes}
        onManualSearch={handleManualSearch}
        isReplace={false}
      />
      
      {activeRecipes.length === 0 ? (
        <Typography variant="body1" sx={{ textAlign: 'center', py: 4 }}>
          {t('no_active_recipes')}
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {activeRecipes.map(recipe => (
            <Grid item key={recipe.id} sx={{ flex: { xs: '1 1 100%', sm: '1 1 50%', md: '1 1 33%', lg: '1 1 25%' } }}>
              <RecipeCard 
                recipe={recipe}
                isActive={true}                     
                onComplete={() => moveToHistory(recipe.id)}
                onFavorite={() => toggleFavorite(recipe.id)} 
                onRemove={removeRecipe}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default HomePage;