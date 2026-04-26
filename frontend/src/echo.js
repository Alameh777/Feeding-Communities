import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

let echoInstance = null;

export function initEcho(token) {
    if (echoInstance) {
        echoInstance.disconnect();
    }
    echoInstance = new Echo({
        broadcaster: 'reverb',
        key: import.meta.env.VITE_REVERB_APP_KEY,
        wsHost: import.meta.env.VITE_REVERB_HOST || 'localhost',
        wsPort: parseInt(import.meta.env.VITE_REVERB_PORT || '8080'),
        wssPort: parseInt(import.meta.env.VITE_REVERB_PORT || '8080'),
        forceTLS: (import.meta.env.VITE_REVERB_SCHEME || 'http') === 'https',
        enabledTransports: ['ws', 'wss'],
        authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
        auth: { headers: { Authorization: `Bearer ${token}` } },
    });
    return echoInstance;
}

export function disconnectEcho() {
    if (echoInstance) {
        echoInstance.disconnect();
        echoInstance = null;
    }
}

export function getEcho() {
    return echoInstance;
}
