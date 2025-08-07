import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemText,
  CircularProgress
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import TTSControls from '../ui/TTSControls';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import DeleteIcon from '@mui/icons-material/Delete';

const RecipeCard = ({
  recipe,
  onComplete,
  onFavorite,
  onRemove,
  onActivate,
  isActive = false,
  isBrowse = false,
  loading = false // Añade loading como prop con valor por defecto
}) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [isActivating, setIsActivating] = useState(false);

  const isFavorite = recipe.isFavorite || false;

  const handleFavorite = () => {
    if (onFavorite) onFavorite(recipe.id);
  };

  const handleActivate = async () => {
    if (!onActivate) return;

    setIsActivating(true);
    try {
      await onActivate(recipe);
    } catch {
      // No es necesario hacer nada con el error, ya se maneja en el componente padre
    } finally {
      setIsActivating(false);
    }
  };

  const ttsText = `${t('recipe')}: ${recipe.nombre}.
${t('description')}: ${recipe.descripcion}.
${t('calories_per_portion')}: ${recipe.calorias_porcion}.
${t('ingredients')}: ${recipe.ingredientes?.map(i => `${i.cantidad} ${i.nombre}`).join(', ')}.
${t('instructions')}: ${recipe.pasos?.join('. ')}`;

  return (
    <Card
      sx={{
        mb: 2,
        borderRadius: 2,
        boxShadow: 3,
        maxWidth: '100%',
        transition: 'transform 0.3s',
        '&:hover': { transform: 'scale(1.02)' }
      }}
    >
      <CardContent>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6" component="div">
            {recipe.nombre}
          </Typography>

          <div>
            {/* Mostrar favorito si hay función y NO es browse */}
            {!isBrowse && onFavorite && (
              <IconButton onClick={handleFavorite} color={isFavorite ? 'error' : 'default'}>
                {isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              </IconButton>
            )}

            {/* Mostrar eliminar si hay función y NO es browse */}
            {onRemove && !isBrowse && (
              <IconButton onClick={() => onRemove(recipe.id)}>
                <DeleteIcon />
              </IconButton>
            )}
          </div>
        </div>

        <div style={{ margin: '10px 0' }}>
          {recipe.etiquetas?.map((tag, index) => (
            <Chip key={index} label={tag} size="small" sx={{ mr: 1, mb: 1 }} color="primary" />
          ))}
        </div>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {recipe.descripcion}
        </Typography>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Typography variant="caption" display="block">
              {t('calories_per_portion')}: {recipe.calorias_porcion}
            </Typography>
            <Typography variant="caption" display="block">
              {t('time')}: {recipe.tiempo_preparacion} {t('minutes')}
            </Typography>
            <Typography variant="caption" display="block">
              {t('serves')}: {recipe.personas}
            </Typography>
          </div>

          <Button size="small" endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />} onClick={() => setExpanded(!expanded)}>
            {expanded ? t('show_less') : t('show_details')}
          </Button>
        </div>

        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
            {t('ingredients')}:
          </Typography>
          <List dense>
            {recipe.ingredientes?.map((ingredient, index) => (
              <ListItem key={index} sx={{ py: 0 }}>
                <ListItemText primary={`${ingredient.cantidad} ${ingredient.nombre}`} />
              </ListItem>
            ))}
          </List>

          <Typography variant="subtitle2" sx={{ mt: 1, mb: 1 }}>
            {t('instructions')}:
          </Typography>
          <ol>
            {recipe.pasos?.map((step, index) => (
              <li key={index}>
                <Typography variant="body2">{step}</Typography>
              </li>
            ))}
          </ol>

          <TTSControls text={ttsText} lang={localStorage.getItem('i18nextLng') || 'es'} sx={{ mt: 2 }} />
        </Collapse>

        {/* Botón marcar completado solo si está activo y no completado */}
        {isActive && !recipe.completed && onComplete && (
          <Button variant="contained" color="primary" fullWidth sx={{ mt: 2 }} onClick={() => onComplete(recipe.id)}>
            {t('mark_completed')}
          </Button>
        )}

        {/* Botón activar solo si NO está activo */}
        {!isActive && onActivate && (
          <Button 
            variant={isBrowse ? 'contained' : 'outlined'} 
            fullWidth 
            sx={{ mt: 2 }} 
            onClick={handleActivate}
            disabled={isActivating || loading}
          >
            {isActivating || loading ? (
              <CircularProgress size={24} />
            ) : (
              t('activate_recipe')
            )}
          </Button>
        )}

      </CardContent>
    </Card>
  );
};

export default RecipeCard;