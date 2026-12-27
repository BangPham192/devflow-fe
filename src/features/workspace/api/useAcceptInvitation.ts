import { useState } from 'react';
import { toErrorMessage } from '../../../services/httpClient';
import { workspaceInvitationApi } from './workspaceInvitationApi';

export function useAcceptInvitation() {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /** Resolves to true when the caller is now a member. */
    async function accept(token: string): Promise<boolean> {
        setIsPending(true);
        setError(null);
        try {
            await workspaceInvitationApi.accept(token);
            return true;
        } catch (caught) {
            setError(
                toErrorMessage(caught, {
                    404: 'This invitation was not found for the account you are signed in with.',
                    409: 'This invitation has already been used or cancelled, or you are already a member.',
                    422: 'This invitation has expired. Ask for a new one.',
                }),
            );
            return false;
        } finally {
            setIsPending(false);
        }
    }

    return { accept, isPending, error };
}
