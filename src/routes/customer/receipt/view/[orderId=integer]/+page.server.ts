import type { PageServerLoad, Actions } from './$types';
import { getReceiptByOrderId } from '$lib/demo/store';
import { error, redirect } from '@sveltejs/kit';

type Receipt = {
    receiptId: string;
    orderId: number;
    createdAt: string;
    amount: number;
    payStatus: string;
    payMethod: string;
    mobNum: string;
    pickupCode: number;
    transactionId: number;
    order: {
        orderId: number;
        status: string;
        mobNum: string;
        amount: number;
        charges: number;
        payMethod: string;
        payStatus: string;
        createdAt: string;
        pickupCode: number;
        notes: string;
        items: {
            name: string;
            quantity: number;
            price: number;
            imgLink: string;
        }[];
        store: {
            storeId: number;
            storeName: string;
        };
    };
};


export const load: PageServerLoad = async ({ params, locals }) => {
    const sessionId = locals.sessionId;
    const orderId = params.orderId;
    if(!sessionId) throw redirect(302, '/customer/auth/login');
    if(!orderId) throw redirect(302, '/customer/order/history');
    try {
        const user = locals.user;
        const receipt = getReceiptByOrderId(parseInt(orderId));
        if (!receipt) {
            throw redirect(302, '/customer/order/history');
        }
        return { 
            receipt: receipt,
            user: user
        };
    } catch(err: any) {
        console.log(err);
        if(err.status === 302){
            throw err;
        }
        throw error(500, {
            message: "API Error",
            code: 500
        });
    }
};