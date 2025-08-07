import React, { useState, useEffect } from 'react';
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
  const [utterance, setUtterance] = useState(null);

  useEffect(() => {
    // Eliminamos la declaración innecesaria de synth aquí
    
    const handleUtteranceEnd = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    if (utterance) {
      utterance.onend = handleUtteranceEnd;
    }

    return () => {
      if (utterance) {
        utterance.onend = null;
      }
    };
  }, [utterance]);

  const handleSpeak = () => {
    // Usamos window.speechSynthesis directamente
    if (isSpeaking && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    if (utterance) {
      window.speechSynthesis.cancel();
    }

    const newUtterance = new SpeechSynthesisUtterance(text);
    newUtterance.lang = lang || 'es-ES';
    newUtterance.rate = 0.9;
    
    setUtterance(newUtterance);
    window.speechSynthesis.speak(newUtterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    window.speechSynthesis.pause();
    setIsPaused(true);
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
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
            >
              {isPaused ? <PlayArrowIcon /> : <PauseIcon />}
            </IconButton>
          </Tooltip>
          
          <Tooltip title={t('stop')}>
            <IconButton 
              onClick={handleStop}
              aria-label={t('stop')}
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