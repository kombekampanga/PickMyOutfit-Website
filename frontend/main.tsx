import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import '@react95/core/GlobalStyle';
import { applySavedAppearance } from './Appearance';

// applies the saved (or default candy) colour theme and wallpaper before anything is drawn
applySavedAppearance();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <App />,
)
