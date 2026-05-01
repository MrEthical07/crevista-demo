import { getCart, setCart } from '$lib/demo/store';
import { json } from '@sveltejs/kit';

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

export async function POST({ params, request, url, locals }) {
    const sessionId  = locals.sessionId;
    if (!sessionId) return json({ cart: [] }, { status: 200 });
    const requestData = await request.json();
    const { cart } = requestData as { cart: CartItem[] };
    return json({ cart: setCart(sessionId, cart) }, { status: 200 });
};

export async function GET({ locals }) {
	const sessionId = locals.sessionId;
	if (!sessionId) return json({ cart: [] }, { status: 200 });
	return json({ cart: getCart(sessionId) }, { status: 200 });
}
