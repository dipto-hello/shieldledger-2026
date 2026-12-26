import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { ShieldLedgerProvider } from './context/ShieldLedgerContext';
import { HomePage } from './pages/HomePage';
import { AppWorkspacePage } from './pages/AppWorkspacePage';
import { AppIntakePage } from './pages/AppIntakePage';
import { AppReadinessPage } from './pages/AppReadinessPage';
import { AppApprovalsPage } from './pages/AppApprovalsPage';
import { AppPoliciesPage } from './pages/AppPoliciesPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { DemoUserPage } from './pages/DemoUserPage';
import { DemoAdminPage } from './pages/DemoAdminPage';
import { AdminPage } from './pages/AdminPage';
import { AuditPage } from './pages/AuditPage';
import { DataPage } from './pages/DataPage';
import { SecurityPage } from './pages/SecurityPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { PresentationPage } from './pages/PresentationPage';
import { PitchDeckPage } from './pages/PitchDeckPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { PromptPage } from './pages/PromptPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <ErrorBoundary>
      <ShieldLedgerProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/app" element={<AppWorkspacePage />} />
              <Route path="/app/intake" element={<AppIntakePage />} />
              <Route path="/app/readiness" element={<AppReadinessPage />} />
              <Route path="/app/approvals" element={<AppApprovalsPage />} />
              <Route path="/app/policies" element={<AppPoliciesPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/demo-user" element={<DemoUserPage />} />
              <Route path="/demo-admin" element={<DemoAdminPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/audit" element={<AuditPage />} />
              <Route path="/data" element={<DataPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/architecture" element={<ArchitecturePage />} />
              <Route path="/presentation" element={<PresentationPage />} />
              <Route path="/pitchdeck" element={<PitchDeckPage />} />
              <Route path="/documentation" element={<DocumentationPage />} />
              <Route path="/prompt" element={<PromptPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </ShieldLedgerProvider>
    </ErrorBoundary>
  );
}
export default App;
