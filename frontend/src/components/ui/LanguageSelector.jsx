import React from 'react';
import { Button, Menu, MenuItem } from '@mui/material';
import { useTranslation } from 'react-i18next';

const LanguageSelector = () => {
  const { i18n } = useTranslation();  // Eliminamos t ya que no se usa
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    handleClose();
  };

  return (
    <div>
      <Button 
        color="inherit" 
        onClick={handleClick}
        aria-controls="language-menu" 
        aria-haspopup="true"
      >
        {i18n.language.toUpperCase()}
      </Button>
      <Menu
        id="language-menu"
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        <MenuItem onClick={() => changeLanguage('es')}>ES - Español</MenuItem>
        <MenuItem onClick={() => changeLanguage('en')}>EN - English</MenuItem>
      </Menu>
    </div>
  );
};

export default LanguageSelector;