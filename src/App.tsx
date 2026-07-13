import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AssessmentPage } from './components/AssessmentPage';
import { LandingPage } from './components/LandingPage';
import { NotFound } from './components/NotFound';

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/esms" element={<AssessmentPage key="esms" instrumentId="esms" />} />
        <Route path="/gpas" element={<AssessmentPage key="gpas" instrumentId="gpas" />} />
        <Route path="/green-port-tccs" element={<AssessmentPage key="tccs" instrumentId="tccs" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppShell>
  );
}
