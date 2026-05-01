import { json } from '@sveltejs/kit';
import { getOrderDetail, updateOrderStatus } from '$lib/demo/store';
import type { DemoOrderStatus } from '$lib/demo/types';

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
const ORDER_STATUS_VALUES: DemoOrderStatus[] = [
    'placed',
    'Pending',
    'Waiting',
    'Completed',
    'Failed',
    'Cancelled'
];

export async function POST({ params, request }) {
    try {
        const parsedStoreId = Number(params.storeId);
        if (Number.isNaN(parsedStoreId) || parsedStoreId < 1) {
            return json({ status: 400, message: 'Invalid store id.' }, { status: 400 });
        }

        const requestData = await request.json();
        const orderId = Number(requestData?.orderId);
        const orderStatus = String(requestData?.orderStatus ?? '');

        if (!Number.isInteger(orderId) || orderId < 1) {
            return json({ status: 400, message: 'Invalid order id.' }, { status: 400 });
        }

        if (!ORDER_STATUS_VALUES.includes(orderStatus as DemoOrderStatus)) {
            return json({ status: 400, message: 'Invalid order status.' }, { status: 400 });
        }

        const order = getOrderDetail(orderId);
        if (!order) {
            return json({ status: 404, message: 'Order not found.' }, { status: 404 });
        }

        if (order.store.storeId !== parsedStoreId) {
            return json(
                { status: 403, message: 'Order does not belong to this store.' },
                { status: 403 }
            );
        }

        const result = updateOrderStatus(orderId, orderStatus as DemoOrderStatus);
        if (!result.ok) {
            return json({ status: 400, message: result.message }, { status: 400 });
        }

        return json({ status: 200, message: result.message, messageText: result.messageText ?? '' });
    } catch (e) {
        console.log(e);
        return json(
            { status: 500, message: 'Something went wrong while updating status.' },
            { status: 500 }
        );
    }
};
