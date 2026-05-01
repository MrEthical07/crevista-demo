import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { getCart, getCartNotes, getStores, placeOrderFromCart } from '$lib/demo/store';
import { error, redirect } from '@sveltejs/kit';
type CartItem = {
    name: string;
    price: number;
    category: string;
    storeId: number;
    description: string;
    image: string;
    itemId: number;
    cartValue: number;
};
type Store = {
    storeName: string;
    storeId: number;
    status: string;
};
type user = {
    mobNum: string;
    name: string;
} | null;


type Order = {
    status: string;
    mobNum: string;
    sessionId: string;
    amount: number;
    charges: number;
    payMethod: string | null;
    payStatus: string;
    createdAt: Date;
    pickupCode: number | null;
    notes: string | null;
    storeId: number;
    totalAmount: number;
}

type orderItems = {
    orderId: number;
    itemId: number;
    quantity: number;
}

export const load: PageServerLoad = async ({ locals }) => {
   const sessionId = locals.sessionId;
   if(!sessionId) throw redirect(302, '/customer/auth/login');
   try {
    const stores: Store[] = getStores();
    const cartItems: CartItem[] = getCart(sessionId);
    const cartNotes = getCartNotes(sessionId);
       if(!cartItems.length) throw redirect(302, '/customer/order/cart');
       const user: user = locals.user || null;
       return { 
           stores: stores,
           cart: cartItems,
           user: user,
           cartNotes
       }
   } catch(err: any) {
       if(err.status === 302) throw err;
       console.log(err);
       throw error(500, {
           message: "API Error",
           code: 500
       });
   }
};


type OrderBroadcast = {
    orderId: number;
    orderTime: string;
    orderStatus: string;
    totalAmount: number;
    pickupCode: string;
    userMobile: string;
    orderItems: { image: string; name: string; quantity: number }[];
    additionalNotes: string;
};

export const actions: Actions = {
    validate: async (event) => {
        const data = await event.request.formData();
        const vpa = data.get('vpa');
        console.log(vpa);
        // return fail(400, { message: 'VPA is not valid' });
        return { success: true };
    },
    placeOrder: async (event) => {
        try{
            const sessionId = event.locals.sessionId;
            const data = await event.request.formData();
            const notes = data.get('notes');
            if (!sessionId) {
				return fail(401, { message: 'Session expired. Please login again.' });
			}
			const placed = placeOrderFromCart(sessionId, {
				notes: notes?.toString() ?? '',
                payMethod: 'UPI',
                origin: event.url.origin
			});
			if (!placed.ok || !placed.orderId) {
				return fail(400, { message: placed.message });
			}
			throw redirect(302, `/customer/order/view/${placed.orderId}`);
        }catch(err:any){
            if(err.status === 302){
                throw err;
            }
            console.log(err);
            throw error(500, {
                message: "Something went wrong while placing order. Please try again later",
                code: 500
            });
        }
    }
}
