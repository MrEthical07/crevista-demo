import { redirect, type RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ cookies, locals }) => {
	cookies.delete('sessionid', { path: '/' });
	locals.sessionId = undefined;
	locals.user = undefined;
	throw redirect(302, '/customer/auth/login');
};
