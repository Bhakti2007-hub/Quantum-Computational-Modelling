import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { LabProvider } from './hooks/useLabContext';
import { ArchivePage } from './pages/ArchivePage';
import { ClassicalSimPage } from './pages/ClassicalSimPage';
import { CommandCenterPage } from './pages/CommandCenterPage';
import { DocsPage } from './pages/DocsPage';
import { FrustrationPage } from './pages/FrustrationPage';
import { HamiltonianPage } from './pages/HamiltonianPage';
import { ObservatoryPage } from './pages/ObservatoryPage';
import { PhaseDiagramPage } from './pages/PhaseDiagramPage';
import { QuantumLabPage } from './pages/QuantumLabPage';

export const App: React.FC = () => {
  return (
    <LabProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<CommandCenterPage />} />
            <Route path="/observatory" element={<ObservatoryPage />} />
            <Route path="/hamiltonian" element={<HamiltonianPage />} />
            <Route path="/frustration" element={<FrustrationPage />} />
            <Route path="/classical" element={<ClassicalSimPage />} />
            <Route path="/quantum" element={<QuantumLabPage />} />
            <Route path="/phase-diagram" element={<PhaseDiagramPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </LabProvider>
  );
};

export default App;
