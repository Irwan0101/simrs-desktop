import React, { useState } from 'react';
import ClinicalCommandCenter from './components/ClinicalCommandCenter';
import LoginPage from './components/LoginPage';

export interface SessionUser {
  name: string;
  role: string;
  shift: string;
}

function App() {
  const [user, setUser] = useState<SessionUser | null>(null);

  if (!user) {
    return <LoginPage onLogin={(u) => setUser(u)} />;
  }

  return <ClinicalCommandCenter user={user} onLogout={() => setUser(null)} />;
}

export default App;
