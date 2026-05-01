import type { PageServerLoad } from './$types';
import {
	getStoreById,
	listMessageLog,
	listStoreCompletedOrdersToday,
	listStoreOrdersToday
} from '$lib/demo/store';

export const load: PageServerLoad = async ({ params }) => {
	const parsedStoreId = Number(params.storeId);
	const storeId = Number.isNaN(parsedStoreId) || parsedStoreId < 1 ? 1 : parsedStoreId;

	const store = getStoreById(storeId);
	const activeOrders = listStoreOrdersToday(storeId);
	const completedOrders = listStoreCompletedOrdersToday(storeId);

	return {
		storeName: store?.storeName ?? `Crevista Store ${storeId}`,
		orders: [...activeOrders, ...completedOrders],
		latestMessages: listMessageLog().slice(0, 6)
	};
};