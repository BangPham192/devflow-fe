import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AcceptInvitationPage from '../pages/AcceptInvitationPage';
import HomePage from '../pages/HomePage';
import LoginPage from '../pages/LoginPage';
import ProjectDetailPage from '../pages/ProjectDetailPage';
import RegisterPage from '../pages/RegisterPage';
import WorkspaceDetailPage from '../pages/WorkspaceDetailPage';
import WorkspacesPage from '../pages/WorkspacesPage';
import RequireAuth from './RequireAuth';

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/"
                    element={
                        <RequireAuth>
                            <HomePage />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/workspaces"
                    element={
                        <RequireAuth>
                            <WorkspacesPage />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/workspaces/:workspaceId"
                    element={
                        <RequireAuth>
                            <WorkspaceDetailPage />
                        </RequireAuth>
                    }
                />
                <Route
                    path="/workspaces/:workspaceId/projects/:projectId"
                    element={
                        <RequireAuth>
                            <ProjectDetailPage />
                        </RequireAuth>
                    }
                />
                <Route path="/invitations/accept" element={<AcceptInvitationPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
