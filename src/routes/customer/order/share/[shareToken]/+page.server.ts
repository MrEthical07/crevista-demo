import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!params.shareToken) {
		throw error(400, {
			message: 'Invalid share token.',
			code: 400
		});
	}

	return {
		shareToken: params.shareToken,
		user: locals.user ?? null
	};
};
