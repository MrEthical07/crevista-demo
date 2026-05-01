import { getCart, getCartNotes, setCart, setCartNotes } from '$lib/demo/store';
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
    const { cart, notes } = requestData as { cart: CartItem[]; notes?: string };
    const nextCart = setCart(sessionId, cart);
    const nextNotes = typeof notes === 'string' ? setCartNotes(sessionId, notes) : getCartNotes(sessionId);
    return json({ cart: nextCart, notes: nextNotes }, { status: 200 });
};

export async function GET({ locals }) {
	const sessionId = locals.sessionId;
	if (!sessionId) return json({ cart: [], notes: '' }, { status: 200 });
	return json({ cart: getCart(sessionId), notes: getCartNotes(sessionId) }, { status: 200 });
}
