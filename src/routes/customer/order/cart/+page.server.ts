import type { PageServerLoad, Actions } from './$types';
import { getCart, getCartNotes, getStores } from '$lib/demo/store';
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

export const load: PageServerLoad = async ({ locals }) => {
   const sessionId = locals.sessionId;
    if(!sessionId) throw redirect(302, '/customer/auth/login');
    try {
       const stores: Store[] = getStores();
       const cartItems: CartItem[] = getCart(sessionId);
       const cartNotes = getCartNotes(sessionId);
       const user: user = locals.user || null;
       return { 
           stores: stores,
           cart: cartItems,
           user: user,
           cartNotes
       }
   } catch (err) {
       console.log(err);
       throw error(500, {
           message: "API Error",
           code: 500
       });
   }
};
