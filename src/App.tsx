import React from 'react';
import './App.css';

// Context
import { AuthProvider } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';

// App Component with Onboarding
import AppWithOnboarding from './components/App/AppWithOnboarding';

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <DataProvider>
          <AppWithOnboarding />
        </DataProvider>
      </AuthProvider>
    </div>
  );
}

export default App;
