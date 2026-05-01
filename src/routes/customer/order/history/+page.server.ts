import type { PageServerLoad, Actions } from './$types';
import { listOrdersByMob } from '$lib/demo/store';
import { error, redirect } from '@sveltejs/kit';

type Order = {
    orderId: number;
    items: number;
    itemList: { name: string; quantity: number }[];
    date: string;
    amount: number;
    status: string;
};


export const load: PageServerLoad = async ({ locals }) => {
    const sessionId = locals.sessionId;
    if(!sessionId) throw redirect(302, '/customer/auth/login');
    try {
        const user = locals.user;
        const orders: Order[] = listOrdersByMob(user?.mobNum ?? '');
        return { 
            orders: orders,
            user: user
        };
    } catch (err) {
        console.log(err);
        throw error(500, {
            message: "API Error",
            code: 500
        });
    }
};
