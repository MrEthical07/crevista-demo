import type { PageServerLoad, Actions } from './$types';
import { getOrderDetail } from '$lib/demo/store';
import { error, redirect } from '@sveltejs/kit';

type OrderItemIndividual = {
    orderId: number;
    status: string;
    mobNum: string;
    amount: number;
    charges: number;
    totalAmount: number;
    payMethod: string | null;
    payStatus: string;
    createdAt: string;
    pickupCode: number | null;
    transactionId: string;
    notes: string | null;
    items: { name: string; quantity: number; price: number; imgLink: string }[];
    store: { storeId: number; storeName: string};  
};


export const load: PageServerLoad = async ({ params, locals }) => {
    const sessionId = locals.sessionId;
    const orderId = params.orderId;
    if(!sessionId) throw redirect(302, '/customer/auth/login');
    if(!orderId) throw redirect(302, '/customer/order/history');
    try {
        const user = locals.user;
        const order: OrderItemIndividual | null = getOrderDetail(parseInt(orderId));
        if (!order) {
            throw redirect(302, '/customer/order/history');
        }
        return { 
            order: order,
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