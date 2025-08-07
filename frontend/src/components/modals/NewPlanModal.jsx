import React, { useState } from 'react';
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
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close'; // Importamos el ícono de la "X"
import PreferenceForm from './PreferenceForm';
import { useTranslation } from 'react-i18next';
import { cancelProcess } from '../../services/api';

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
  onGenerate,
  onManualSearch, // Nueva prop para búsqueda manual
  isReplace = false
}) => {
  const { t } = useTranslation();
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
  const [processId, setProcessId] = useState(null);

  // Restablecer el formulario a los valores iniciales
  const resetForm = () => {
    setPersonalized(true);
    setPreferences({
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
    setErrors({});
    setSubmitError(null);
    setProcessId(null);
  };

  const validateForm = () => {
    if (!personalized) return true; // No requiere validación si no es personalizado
    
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

  // Llamada para generar recetas
  const handleSubmit = async () => {
    if (personalized && !validateForm()) {
      setSubmitError(t('fix_errors'));
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      if (personalized) {
        const { process_id } = await onGenerate(preferences);  // Desestructurar recetas y process_id
        setProcessId(process_id);  // Almacenar el process_id para futuras cancelaciones
      } else {
        onManualSearch();  // Llamar a la función de búsqueda manual
      }
      onClose();
    } catch (error) {
      console.error('Error generating recipes:', error);
      setSubmitError(t('generation_error'));
    } finally {
      setLoading(false);
    }
  };

  // Llamada para cancelar el proceso
  const handleCancelProcess = async () => {
    if (processId) {
      try {
        await cancelProcess(processId);  // Llamar a la función de cancelación
        console.log('Proceso cancelado');
      } catch (error) {
        console.error('Error al cancelar el proceso:', error);
      }
    }
  };

  // Cerrar el modal y cancelar el proceso si está en ejecución
  const handleCloseClick = () => {
    if (loading && processId) {
      console.log('Cancelando el proceso...');
      handleCancelProcess();  // Intentar cancelar el proceso
    }
    resetForm();  // Restablecer el formulario al cerrar el modal
    onClose();  // Cerrar el modal
  };

  return (
    <Modal 
      open={open} 
      onClose={() => {}} // Prevenimos el cierre haciendo clic fuera del modal
      closeAfterTransition // Agregar para que cierre solo después de la animación
    >
      <Box sx={modalStyle}>
        {/* Botón de cierre con "X" */}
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

        <Typography variant="h6" gutterBottom>
          {isReplace ? t('replace_recipe') : t('new_plan')}
        </Typography>
        
        <Typography mb={2}>{t('personalized_recommendation')}</Typography>
        
        <RadioGroup 
          value={personalized} 
          onChange={e => setPersonalized(e.target.value === 'true')}
          row
          sx={{ mb: 2 }}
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
          {loading ? <CircularProgress size={24} /> : 
            personalized ? t('generate_recipes') : t('browse_recipes')}
        </Button>
      </Box>
    </Modal>
  );
};

export default NewPlanModal;