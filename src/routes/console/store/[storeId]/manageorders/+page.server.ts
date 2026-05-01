import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { listStoreCompletedOrdersToday, listStoreOrdersToday } from '$lib/demo/store';
import { error, redirect } from '@sveltejs/kit';

type Order = {
    orderId: number;
    orderTime: string;
    orderStatus: string;
    totalAmount: number;
    pickupCode: string;
    userMobile: string;
    orderItems: { image: string; name: string; quantity: number }[];
    additionalNotes: string;
};


export const load: PageServerLoad = async ({ params }) => {
    try{
        const parsedStoreId = Number(params.storeId);
        const storeId = Number.isNaN(parsedStoreId) || parsedStoreId < 1 ? 1 : parsedStoreId;
        const orders = listStoreOrdersToday(storeId);
        const completeOrders = listStoreCompletedOrdersToday(storeId);
        const ordersRaw = orders.concat(completeOrders);
        const orderCount = ordersRaw.length;
        return { ordersRaw: ordersRaw, orderCount: orderCount, storeId };
    }
    catch(err){
        console.log(err);
    }
};