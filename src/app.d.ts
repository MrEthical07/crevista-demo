// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface Error {
			code: number;
			message: string;
			errorId?: string;
		}
		interface Locals {
			sessionId?: string;
			user?: {
				mobNum: string;
				name: string;
				sessionId: string;
			};
		}
		interface PageData {
			user?: {
				mobNum: string;
				name: string;
				sessionId: string;
			};
		}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
