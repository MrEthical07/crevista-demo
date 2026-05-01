import { redirect, type Handle, type HandleServerError } from '@sveltejs/kit';
import { getSessionById } from '$lib/demo/store';

export const handle: Handle = async ({ event, resolve }) => {
	const urlPath = event.url.pathname;
	if (urlPath.startsWith('/customer/sso/')) {
		const sessionId = urlPath.split('/customer/sso/')[1];
		event.cookies.set('sessionid', sessionId, { path: '/', maxAge: 60 * 60 * 24 * 7 });
		throw redirect(302, '/customer/order/new');
	}

	const sessionId = event.cookies.get('sessionid');
	if (sessionId) {
		const session = getSessionById(sessionId);
		if (!session) {
			event.cookies.delete('sessionid', { path: '/' });
			throw redirect(302, '/customer/auth/login');
		}
		event.locals.sessionId = sessionId;
		event.locals.user = {
			mobNum: session.mobNum,
			name: session.name,
			sessionId: session.sessionId
		};
		return resolve(event);
	}

	return resolve(event);
};


export const handleError: HandleServerError = async ({ error, status }) => {
	const errorId = crypto.randomUUID();

	// example integration with https://sentry.io/
	// Sentry.captureException(error, {
	// 	extra: { event, errorId, status }
	// });
	console.error(error);
	return {
		code: status,
		message: 'Whoops!',
		errorId
	};
};
