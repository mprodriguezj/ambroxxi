import React, { useState, useCallback } from 'react';
import { 
  Modal, 
  Box, 
  Button, 
  Typography, 
  RadioGroup, 
  FormControlLabel, 
  Radio,
  CircularProgress,
  Alert,
  IconButton,
  Backdrop
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PreferenceForm from './PreferenceForm';
import { useTranslation } from 'react-i18next';
import { generateRecipeSync } from '../../services/api'; // Importamos la función síncrona

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '90%', sm: '80%', md: '600px' },
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  maxHeight: '90vh',
  overflowY: 'auto'
};

const NewPlanModal = ({ 
  open, 
  onClose, 
  onManualSearch,
  isReplace = false
}) => {
  const { t, i18n } = useTranslation();
  const [personalized, setPersonalized] = useState(true);
  const [preferences, setPreferences] = useState({
    foods: [],
    budget: "",
    time: "",
    condition: "none",
    preference: "none",
    people: 1,
    plan_type: "single",
    meal_type: "",
    region: ""
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const validateForm = () => {
    if (!personalized) return true;
    
    const newErrors = {};
    
    if (!preferences.foods || preferences.foods.length === 0) {
      newErrors.foods = t('foods_required');
    }
    
    if (!preferences.time) {
      newErrors.time = t('time_required');
    } else if (parseFloat(preferences.time) <= 0) {
      newErrors.time = t('time_positive');
    }
    
    if (!preferences.people || preferences.people <= 0) {
      newErrors.people = t('people_required');
    }
    
    if (!preferences.meal_type) {
      newErrors.meal_type = t('meal_type_required');
    }
    
    if (!preferences.region) {
      newErrors.region = t('region_required');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const consultRecipe = useCallback(async (requestData) => {
    setLoading(true);
    
    try {
      // Usamos la función síncrona generateRecipeSync
      const recetas = await generateRecipeSync({
        ...requestData,
        language: i18n.language
      });

      if (!recetas || recetas.length === 0) {
        throw new Error('No se encontraron recetas');
      }

      return recetas;
    } catch (error) {
      console.error("Error al generar recetas:", error);
      setSubmitError(t('generation_error'));
      throw error;
    } finally {
      setLoading(false);
    }
  }, [i18n.language, t]);

  const handleSubmit = async () => {
    if (personalized && !validateForm()) {
      setSubmitError(t('fix_errors'));
      return;
    }
    
    setLoading(true);
    setSubmitError(null);
    
    try {
      if (personalized) {
        const recetas = await consultRecipe(preferences);
        console.log('Recetas generadas:', recetas);
        // Aquí puedes manejar las recetas generadas
        // Por ejemplo: onRecipesGenerated(recetas);
      } else {
        onManualSearch();
      }
      onClose();
    } catch (error) {
      console.error('Error en el proceso:', error);
      setSubmitError(t('generation_error'));
    } finally {
      setLoading(false);
    }
  };

  const handleCloseClick = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Modal 
      open={open}
      onClose={loading ? undefined : onClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        sx: { 
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          pointerEvents: loading ? 'none' : 'auto'
        }
      }}
    >
      <Box sx={modalStyle}>
        {!loading && (
          <IconButton 
            edge="end" 
            color="inherit" 
            onClick={handleCloseClick}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              zIndex: 1
            }}
          >
            <CloseIcon />
          </IconButton>
        )}

        <Typography variant="h6" gutterBottom>
          {isReplace ? t('replace_recipe') : t('new_plan')}
        </Typography>
        
        <Typography mb={2}>{t('personalized_recommendation')}</Typography>
        
        <RadioGroup 
          value={personalized} 
          onChange={e => setPersonalized(e.target.value === 'true')}
          row
          sx={{ mb: 2 }}
          disabled={loading}
        >
          <FormControlLabel 
            value={true} 
            control={<Radio />} 
            label={t('yes')} 
          />
          <FormControlLabel 
            value={false} 
            control={<Radio />} 
            label={t('no')} 
          />
        </RadioGroup>
        
        {personalized ? (
          <PreferenceForm 
            preferences={preferences} 
            setPreferences={setPreferences}
            errors={errors}
            disabled={loading}
          />
        ) : (
          <Typography variant="body1" sx={{ mb: 2 }}>
            {t('manual_search_description')}
          </Typography>
        )}
        
        {submitError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {submitError}
          </Alert>
        )}
        
        <Button 
          variant="contained" 
          color="primary" 
          onClick={handleSubmit}
          sx={{ mt: 2 }}
          fullWidth
          disabled={loading}
        >
          {loading ? (
            <>
              <CircularProgress size={24} sx={{ mr: 1 }} />
              {t('generating_recipes')}
            </>
          ) : personalized ? t('generate_recipes') : t('browse_recipes')}
        </Button>

        {loading && (
          <Box sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1
          }}>
            <CircularProgress />
          </Box>
        )}
      </Box>
    </Modal>
  );
};

export default NewPlanModal;