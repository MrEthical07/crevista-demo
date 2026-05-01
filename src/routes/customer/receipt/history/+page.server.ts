import type { PageServerLoad, Actions } from './$types';
import { listReceiptsByMob } from '$lib/demo/store';
import { error, redirect } from '@sveltejs/kit';

type Receipt = {
    receiptId: string;
    orderId: number;
    items: number;
    itemList: { name: string; quantity: number }[];
    time: string;
    amount: number;
    status: string;
    method: string;
};


export const load: PageServerLoad = async ({ locals }) => {
    const sessionId = locals.sessionId;
    if(!sessionId) throw redirect(302, '/customer/auth/login');
    try {
        const user = locals.user;
        const receipts: Receipt[] = listReceiptsByMob(user?.mobNum ?? '');
        return { 
            receipts: receipts,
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
