import React, { useState } from 'react';
import { 
  TextField, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel, 
  Grid,
  Typography,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  FormHelperText
} from '@mui/material';
import { useTranslation } from 'react-i18next';

const regionOptions = [
  { value: 'colombia', label: 'Colombia' },
  { value: 'mexico', label: 'Mexico' },
  { value: 'usa', label: 'United States' },
  { value: 'spain', label: 'Spain' },
  { value: 'argentina', label: 'Argentina' },
  { value: 'peru', label: 'Peru' },
  { value: 'brazil', label: 'Brazil' },
  { value: 'chile', label: 'Chile' },
];

const PreferenceForm = ({ preferences, setPreferences, errors }) => {
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.language;
  const [useBudget, setUseBudget] = useState(!!preferences.budget);
  
  // Restringir caracteres no numéricos (excepto punto decimal)
  const handleNumericInput = (e) => {
    const { name, value } = e.target;
    // Permite solo números y un punto decimal
    if (/^\d*\.?\d*$/.test(value)) {
      setPreferences(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPreferences(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleBudgetToggle = (e) => {
    const checked = e.target.checked;
    setUseBudget(checked);
    if (!checked) {
      setPreferences(prev => ({
        ...prev,
        budget: ""
      }));
    }
  };

  const medicalConditions = [
    { value: 'none', label: t('none') },
    { value: 'diabetes', label: t('diabetes') },
    { value: 'hypertension', label: t('hypertension') },
    { value: 'high_cholesterol', label: t('high_cholesterol') },
    { value: 'celiac', label: t('celiac') },
    { value: 'obesity', label: t('obesity') },
  ];

  const dietaryPreferences = [
    { value: 'none', label: t('none') },
    { value: 'vegetarian', label: t('vegetarian') },
    { value: 'vegan', label: t('vegan') },
    { value: 'gluten_free', label: t('gluten_free') },
    { value: 'lactose_free', label: t('lactose_free') },
    { value: 'no_added_sugar', label: t('no_added_sugar') },
    { value: 'low_carb', label: t('low_carb') },
  ];

  // Obtener símbolo de moneda basado en idioma
  const getCurrencySymbol = () => {
    return currentLanguage === 'es' ? 'COP$' : '$';
  };

  // Obtener texto de moneda basado en idioma
  const getCurrencyText = () => {
    return currentLanguage === 'es' ? 'COP' : 'USD';
  };

  return (
    <Grid container spacing={2} sx={{ mt: 0 }}>
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom sx={{ whiteSpace: 'nowrap' }}>
          {t('dietary_preferences')}
        </Typography>
      </Grid>

      <Grid item xs={12}>
        <TextField
          label={t('available_foods')}
          name="foods"
          value={preferences.foods || ''}
          onChange={(e) => setPreferences(prev => ({
            ...prev,
            foods: e.target.value.split(',').map(item => item.trim())
          }))}
          fullWidth
          helperText={t('comma_separated')}
          error={!!errors.foods}
          required
          sx={{ minWidth: 250 }}
        />
        {errors.foods && <FormHelperText error>{errors.foods}</FormHelperText>}
      </Grid>

      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Checkbox 
              checked={useBudget} 
              onChange={handleBudgetToggle} 
            />
          }
          label={t('use_budget')}
        />
        {useBudget && (
          <TextField
            label={`${t('budget')} (${getCurrencyText()})`}
            name="budget"
            type="text"
            value={preferences.budget || ''}
            onChange={handleNumericInput}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  {getCurrencySymbol()}
                </InputAdornment>
              ),
              inputProps: { 
                min: 0,
                pattern: "[0-9]*" 
              }
            }}
            error={!!errors.budget}
            required={useBudget}
            sx={{ minWidth: 250 }}
          />
        )}
        {errors.budget && <FormHelperText error>{errors.budget}</FormHelperText>}
      </Grid>

      <Grid item xs={12}>
        <TextField
          label={`${t('time')} (${t('minutes')})`}
          name="time"
          type="text"
          value={preferences.time || ''}
          onChange={handleNumericInput}
          fullWidth
          inputProps={{ 
            min: 0,
            pattern: "[0-9]*"
          }}
          error={!!errors.time}
          required
          sx={{ minWidth: 250 }}
        />
        {errors.time && <FormHelperText error>{errors.time}</FormHelperText>}
      </Grid>

      <Grid item xs={12}>
        <TextField
          label={t('people')}
          name="people"
          type="number"
          value={preferences.people || 1}
          onChange={handleChange}
          fullWidth
          inputProps={{ min: 1 }}
          error={!!errors.people}
          required
          sx={{ minWidth: 250 }}
        />
        {errors.people && <FormHelperText error>{errors.people}</FormHelperText>}
      </Grid>

      <Grid item xs={12}>
        <FormControl fullWidth error={!!errors.condition} required sx={{ minWidth: 250 }}>
          <InputLabel>{t('medical_condition')}</InputLabel>
          <Select
            name="condition"
            value={preferences.condition || 'none'}
            onChange={handleChange}
            label={t('medical_condition')}
          >
            {medicalConditions.map((condition) => (
              <MenuItem key={condition.value} value={condition.value}>
                {condition.label}
              </MenuItem>
            ))}
          </Select>
          {errors.condition && <FormHelperText error>{errors.condition}</FormHelperText>}
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <FormControl fullWidth error={!!errors.preference} required sx={{ minWidth: 250 }}>
          <InputLabel>{t('dietary_preference')}</InputLabel>
          <Select
            name="preference"
            value={preferences.preference || 'none'}
            onChange={handleChange}
            label={t('dietary_preference')}
          >
            {dietaryPreferences.map((preference) => (
              <MenuItem key={preference.value} value={preference.value}>
                {preference.label}
              </MenuItem>
            ))}
          </Select>
          {errors.preference && <FormHelperText error>{errors.preference}</FormHelperText>}
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <FormControl fullWidth error={!!errors.plan_type} required sx={{ minWidth: 250 }}>
          <InputLabel>{t('plan_type')}</InputLabel>
          <Select
            name="plan_type"
            value={preferences.plan_type || 'single'}
            onChange={handleChange}
            label={t('plan_type')}
          >
            <MenuItem value="single">{t('individual')}</MenuItem>
            <MenuItem value="weekly">{t('weekly')}</MenuItem>
            <MenuItem value="monthly">{t('monthly')}</MenuItem>
          </Select>
          {errors.plan_type && <FormHelperText error>{errors.plan_type}</FormHelperText>}
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <FormControl fullWidth error={!!errors.meal_type} required sx={{ minWidth: 250 }}>
          <InputLabel>{t('meal_type')}</InputLabel>
          <Select
            name="meal_type"
            value={preferences.meal_type || ''}
            onChange={handleChange}
            label={t('meal_type')}
          >
            <MenuItem value="breakfast">{t('breakfast')}</MenuItem>
            <MenuItem value="lunch">{t('lunch')}</MenuItem>
            <MenuItem value="dinner">{t('dinner')}</MenuItem>
          </Select>
          {errors.meal_type && <FormHelperText error>{errors.meal_type}</FormHelperText>}
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <FormControl fullWidth error={!!errors.region} required sx={{ minWidth: 250 }}>
          <InputLabel>{t('region')}</InputLabel>
          <Select
            name="region"
            value={preferences.region || ''}
            onChange={handleChange}
            label={t('region')}
          >
            {regionOptions.map((region) => (
              <MenuItem key={region.value} value={region.value}>
                {t(region.value)}
              </MenuItem>
            ))}
          </Select>
          {errors.region && <FormHelperText error>{errors.region}</FormHelperText>}
        </FormControl>
      </Grid>
    </Grid>
  );
};

export default PreferenceForm;