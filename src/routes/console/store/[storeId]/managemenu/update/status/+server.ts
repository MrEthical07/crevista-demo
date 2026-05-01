import { json } from '@sveltejs/kit';
import { updateStoreStatus } from '$lib/demo/store';
import type { DemoStoreStatus } from '$lib/demo/types';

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
const STORE_STATUS_VALUES: DemoStoreStatus[] = ['open', 'closed'];

export async function POST({ params, request }) {
    try {
        const parsedStoreId = Number(params.storeId);
        if (Number.isNaN(parsedStoreId) || parsedStoreId < 1) {
            return json({ status: 400, message: 'Invalid store id.' }, { status: 400 });
        }

        const requestData = await request.json();
        const status = String(requestData?.status ?? '').toLowerCase() as DemoStoreStatus;
        if (!STORE_STATUS_VALUES.includes(status)) {
            return json({ status: 400, message: 'Invalid store status.' }, { status: 400 });
        }

        const store = updateStoreStatus(parsedStoreId, status);
        if (!store) {
            return json({ status: 404, message: 'Store not found.' }, { status: 404 });
        }

        return json({ status: 200, store });
    } catch (e) {
        console.log(e);
        return json({ status: 500, message: 'Failed to update store status.' }, { status: 500 });
    }
};
