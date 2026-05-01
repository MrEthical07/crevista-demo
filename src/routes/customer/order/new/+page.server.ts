import type { PageServerLoad, Actions } from './$types';
import { getAllAvailableMenu, getCart, getStores } from '$lib/demo/store';
import { error, redirect } from '@sveltejs/kit';
type MenuItem = {
    name: string;
    price: number;
    category: string;
    storeId: number;
    description: string;
    image: string;
    itemId: number;
    calories: number | null;
    ingredients: string;
};

//send array of menuitems to frontend in var called completeMenu


type Store = {
    storeName: string;
    storeId: number;
    status: string;
};
//send array of stores to frontend in var called stores


 export const load: PageServerLoad = async ({fetch, params, locals}) => {
    const sessionId = locals.sessionId;
    if(!sessionId) throw redirect(302, '/customer/auth/login');
    try{
        const stores: Store[] = getStores();
        const menu: MenuItem[] = getAllAvailableMenu();
        const cartItems = getCart(sessionId);
        const user = locals.user;
        return { 
            stores: stores,
            completeMenu: menu,
            user,
            cart: cartItems
        };
    }catch(err){
        console.log(err);
        error(500, {
            message: "API Error",
            code: 500
        });
    }
};
