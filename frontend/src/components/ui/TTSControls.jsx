import React, { useState, useEffect, useRef } from 'react';
import { IconButton, Tooltip, Box } from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import { useTranslation } from 'react-i18next';

const TTSControls = ({ text, lang, sx }) => {
  const { t } = useTranslation();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef(null);
  const synthRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    synthRef.current = window.speechSynthesis;
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    // Cancelar la reproducción anterior cuando cambia el texto
    if (synthRef.current && synthRef.current.speaking) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }, [text]);

  const handleSpeak = () => {
    if (!synthRef.current || !text) return;

    if (isSpeaking && isPaused) {
      synthRef.current.resume();
      setIsPaused(false);
      return;
    }

    // Cancelar cualquier reproducción en curso
    if (synthRef.current.speaking || synthRef.current.paused) {
      synthRef.current.cancel();
    }

    const newUtterance = new SpeechSynthesisUtterance(text);
    newUtterance.lang = lang || 'es-ES';
    newUtterance.rate = 0.9;

    newUtterance.onend = () => {
      if (isMountedRef.current) {
        setIsSpeaking(false);
        setIsPaused(false);
      }
    };

    newUtterance.onerror = (event) => {
      // Solo mostrar errores que no sean 'interrupted'
      if (event.error !== 'interrupted') {
        console.error('Error en speech synthesis:', event);
      }
      if (isMountedRef.current) {
        setIsSpeaking(false);
        setIsPaused(false);
      }
    };

    newUtterance.onboundary = () => {
      // Opcional: para seguimiento de progreso
    };

    utteranceRef.current = newUtterance;
    synthRef.current.speak(newUtterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (!synthRef.current) return;
    
    if (synthRef.current.paused) {
      synthRef.current.resume();
      setIsPaused(false);
    } else {
      synthRef.current.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (!synthRef.current) return;
    
    synthRef.current.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', ...sx }}>
      <Tooltip title={t('read_aloud')}>
        <IconButton 
          onClick={handleSpeak} 
          color="primary"
          aria-label={t('read_aloud')}
          disabled={!text}
        >
          {isSpeaking && isPaused ? <PlayArrowIcon /> : <VolumeUpIcon />}
        </IconButton>
      </Tooltip>
      
      {isSpeaking && (
        <>
          <Tooltip title={isPaused ? t('resume') : t('pause')}>
            <IconButton 
              onClick={handlePause}
              aria-label={isPaused ? t('resume') : t('pause')}
              disabled={!text}
            >
              {isPaused ? <PlayArrowIcon /> : <PauseIcon />}
            </IconButton>
          </Tooltip>
          
          <Tooltip title={t('stop')}>
            <IconButton 
              onClick={handleStop}
              aria-label={t('stop')}
              disabled={!text}
            >
              <StopIcon />
            </IconButton>
          </Tooltip>
        </>
      )}
    </Box>
  );
};

export default TTSControls;