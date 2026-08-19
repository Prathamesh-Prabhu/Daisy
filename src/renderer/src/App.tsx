import React, { useState, useEffect } from 'react';
import { WidgetView } from './components/Widget/WidgetView';
import { MainAppView } from './components/MainApp/MainAppView';
import { CommandPaletteWindowView } from './components/CommandPalette/CommandPaletteWindowView';

export const App: React.FC = () => {
  const [route, setRoute] = useState<string>('widget');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setRoute(hash || 'widget');
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (route === 'main') {
    return <MainAppView />;
  }

  if (route === 'command' || route === 'command-palette') {
    return <CommandPaletteWindowView />;
  }

  return <WidgetView />;
};
