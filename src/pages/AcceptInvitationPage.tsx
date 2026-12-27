import { Alert, App as AntdApp, Button } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import { clearTokens, getAccessToken, useCurrentUser } from '../features/auth';
import { useAcceptInvitation } from '../features/workspace';

export default function AcceptInvitationPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { message } = AntdApp.useApp();
    const { accept, isPending, error } = useAcceptInvitation();
    const { user } = useCurrentUser();
    const token = new URLSearchParams(location.hash.slice(1)).get('token');

    // Invitees may not have an account yet, so this page is public and offers both ways in.
    const isSignedIn = Boolean(getAccessToken());
    const returnState = { from: location.pathname + location.hash };

    async function handleAccept(invitationToken: string) {
        if (await accept(invitationToken)) {
            message.success('You joined the workspace.');
            navigate('/workspaces', { replace: true });
        }
    }

    function handleSwitchAccount() {
        clearTokens();
        navigate('/login', { state: returnState });
    }

    return (
        <AuthLayout
            title="Workspace invitation"
            subtitle="Join your team on DevFlow"
            footer={
                isSignedIn && (
                    <Link to="/workspaces" className="font-medium text-blue-600 hover:underline">
                        Go to my workspaces
                    </Link>
                )
            }
        >
            {!token ? (
                <Alert type="error" showIcon message="This invitation link is incomplete." />
            ) : !isSignedIn ? (
                <div className="flex flex-col gap-3">
                    <Alert
                        type="info"
                        showIcon
                        message="Use the e-mail address this invitation was sent to."
                    />
                    <Link to="/register" state={returnState}>
                        <Button type="primary" size="large" block>
                            Create an account
                        </Button>
                    </Link>
                    <Link to="/login" state={returnState}>
                        <Button size="large" block>
                            I already have an account
                        </Button>
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {user && (
                        <Alert type="info" showIcon message={`You are signed in as ${user.email}.`} />
                    )}
                    {error && <Alert type="error" showIcon message={error} />}
                    <Button
                        type="primary"
                        size="large"
                        block
                        loading={isPending}
                        onClick={() => handleAccept(token)}
                    >
                        Accept invitation
                    </Button>
                    <Button type="link" onClick={handleSwitchAccount}>
                        Use a different account
                    </Button>
                </div>
            )}
        </AuthLayout>
    );
}
