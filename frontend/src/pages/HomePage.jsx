import React, { useState, useContext } from 'react';
import { Container, Grid, Button, Typography, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import RecipeContext from '../contexts/RecipeContext';
import RecipeCard from '../components/dashboard/RecipeCard';
import NewPlanModal from '../components/modals/NewPlanModal';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { 
    activeRecipes, 
    toggleFavorite,
    removeRecipe,
    moveToHistory,  // Funciones del contexto
  } = useContext(RecipeContext);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [loading] = useState(false);

  // Acción de búsqueda manual (cuando el usuario quiera explorar recetas)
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
          onClick={() => setModalOpen(true)}  // Abre el modal
          disabled={loading}
          sx={{ mt: 1 }}
        >
          {t('create_new_plan')}
        </Button>
      </Box>

      {/* Modal para generar nuevas recetas */}
      <NewPlanModal 
        open={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onManualSearch={handleManualSearch}  // Pasa el método de búsqueda manual
      />
      
      {/* Mostrar las recetas activas */}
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
                onComplete={() => moveToHistory(recipe.id)}  // Mover a historial
                onFavorite={() => toggleFavorite(recipe.id)}  // Marcar como favorito
                onRemove={removeRecipe}  // Eliminar receta
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default HomePage;