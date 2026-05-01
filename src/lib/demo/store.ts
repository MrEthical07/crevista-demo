import { DEFAULT_DEMO_OTP, DEMO_STATE_VERSION, createSeedState } from './seed';
import { buildLoginLinkMessage, buildOrderStatusMessage, buildOtpMessage } from './messages';
import { emitSyncEvent, subscribeSyncEvents } from './sync';
import type {
	DemoCartItem,
	DemoConsoleAuth,
	DemoCustomerAuth,
	DemoMenuItem,
	DemoMessageLog,
	DemoOrder,
	DemoOrderStatus,
	DemoReceipt,
	DemoSession,
	DemoState,
	DemoStore,
	DemoStoreStatus,
	DemoSyncEventType,
	DemoUser
} from './types';

const STATE_KEY = 'crevista-demo-state-v1';
const CUSTOMER_AUTH_KEY = 'crevista-demo-customer-auth-v1';
const CONSOLE_AUTH_KEY = 'crevista-demo-console-auth-v1';
const SHARE_LINKS_KEY = 'crevista-demo-share-links-v1';

const LEGACY_STATE_KEYS = ['brewhub-demo-state-v1', 'encave-demo-state-v1'] as const;
const LEGACY_CUSTOMER_AUTH_KEYS = ['brewhub-demo-customer-auth-v1', 'encave-demo-customer-auth-v1'] as const;
const LEGACY_CONSOLE_AUTH_KEYS = ['brewhub-demo-console-auth-v1', 'encave-demo-console-auth-v1'] as const;
const LEGACY_SHARE_LINKS_KEYS = ['brewhub-demo-share-links-v1'] as const;

let serverMemoryState: DemoState = createSeedState();
let didMigrateLegacyKeys = false;

type DemoShareRecord = {
	token: string;
	orderId: number;
	createdAt: number;
	expiresAt: number;
	deviceFingerprint: string;
};

const DEMO_SHARE_TTL_MS = 24 * 60 * 60 * 1000;
const DEMO_SHARE_LIMITATION_MESSAGE =
	'oops demo links only work in the main browser used for creating the link (demo limitations)';

const isBrowser = (): boolean => {
	return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
};

const clone = <T>(value: T): T => {
	if (typeof structuredClone === 'function') {
		return structuredClone(value);
	}
	return JSON.parse(JSON.stringify(value)) as T;
};

const sanitizeState = (state: DemoState): DemoState => {
	if (state.version !== DEMO_STATE_VERSION) {
		return createSeedState();
	}
	const safeState = state as DemoState & { cartNotes?: Record<string, string> };
	if (!safeState.cartNotes) {
		return { ...state, cartNotes: {} };
	}
	return state;
};

const migrateLegacyKeys = (): void => {
	if (!isBrowser() || didMigrateLegacyKeys) {
		return;
	}

	const mappings = [
		{ next: STATE_KEY, legacy: LEGACY_STATE_KEYS },
		{ next: CUSTOMER_AUTH_KEY, legacy: LEGACY_CUSTOMER_AUTH_KEYS },
		{ next: CONSOLE_AUTH_KEY, legacy: LEGACY_CONSOLE_AUTH_KEYS },
		{ next: SHARE_LINKS_KEY, legacy: LEGACY_SHARE_LINKS_KEYS }
	] as const;

	for (const mapping of mappings) {
		if (!localStorage.getItem(mapping.next)) {
			const legacyKey = mapping.legacy.find((key) => Boolean(localStorage.getItem(key)));
			const legacyValue = legacyKey ? localStorage.getItem(legacyKey) : null;
			if (legacyValue) {
				localStorage.setItem(mapping.next, legacyValue);
			}
		}
	}

	didMigrateLegacyKeys = true;
};

const readState = (): DemoState => {
	if (!isBrowser()) {
		return clone(serverMemoryState);
	}

	migrateLegacyKeys();

	const raw = localStorage.getItem(STATE_KEY);
	if (!raw) {
		const seed = createSeedState();
		localStorage.setItem(STATE_KEY, JSON.stringify(seed));
		return clone(seed);
	}

	try {
		const parsed = JSON.parse(raw) as DemoState;
		const safe = sanitizeState(parsed);
		if (safe.version !== parsed.version) {
			localStorage.setItem(STATE_KEY, JSON.stringify(safe));
		}
		return clone(safe);
	} catch {
		const seed = createSeedState();
		localStorage.setItem(STATE_KEY, JSON.stringify(seed));
		return clone(seed);
	}
};

const writeState = (
	nextState: DemoState,
	eventType?: DemoSyncEventType,
	payload?: Record<string, unknown>
): void => {
	const safeState = sanitizeState(nextState);
	if (isBrowser()) {
		localStorage.setItem(STATE_KEY, JSON.stringify(safeState));
		if (eventType) {
			emitSyncEvent(eventType, payload);
		}
		return;
	}
	serverMemoryState = clone(safeState);
};

const updateState = <T>(
	updater: (draft: DemoState) => T,
	eventType?: DemoSyncEventType,
	payload?: Record<string, unknown>
): T => {
	const draft = readState();
	const result = updater(draft);
	writeState(draft, eventType, payload);
	return result;
};

const randomDigits = (length: number): string => {
	let out = '';
	while (out.length < length) {
		out += Math.floor(Math.random() * 10).toString();
	}
	return out.slice(0, length);
};

const randomId = (prefix: string): string => {
	return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const getDeviceFingerprint = (): string => {
	if (!isBrowser()) {
		return 'server';
	}
	const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'unknown';
	const userAgent = navigator.userAgent ?? 'unknown';
	const platform = navigator.platform ?? 'unknown';
	const language = navigator.language ?? 'unknown';
	return `${userAgent}::${platform}::${language}::${timezone}`;
};

const readShareLinks = (): Record<string, DemoShareRecord> => {
	if (!isBrowser()) {
		return {};
	}
	migrateLegacyKeys();
	const raw = localStorage.getItem(SHARE_LINKS_KEY);
	if (!raw) {
		return {};
	}
	try {
		return JSON.parse(raw) as Record<string, DemoShareRecord>;
	} catch {
		return {};
	}
};

const writeShareLinks = (links: Record<string, DemoShareRecord>): void => {
	if (!isBrowser()) {
		return;
	}
	localStorage.setItem(SHARE_LINKS_KEY, JSON.stringify(links));
};

const cleanupExpiredShareLinks = (
	links: Record<string, DemoShareRecord>,
	now = Date.now()
): Record<string, DemoShareRecord> => {
	const nextLinks: Record<string, DemoShareRecord> = {};
	for (const [token, value] of Object.entries(links)) {
		if (value.expiresAt > now) {
			nextLinks[token] = value;
		}
	}
	return nextLinks;
};

const getRuntimeOrigin = (fallbackOrigin?: string): string => {
	if (fallbackOrigin && fallbackOrigin.length > 0) {
		return fallbackOrigin;
	}
	if (typeof window !== 'undefined' && window.location?.origin) {
		return window.location.origin;
	}
	return 'https://demo.crevista.in';
};

const createSessionId = (): string => {
	const seed = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
	return seed.slice(0, 16).toUpperCase();
};

const createGuestName = (mobNum: string): string => {
	return `Guest ${mobNum.slice(-4)}`;
};

const ensureUser = (state: DemoState, mobNum: string): DemoUser => {
	const existing = state.users.find((user) => user.mobNum === mobNum);
	if (existing) {
		return existing;
	}
	const user: DemoUser = {
		userId: state.nextUserId,
		mobNum,
		name: createGuestName(mobNum),
		walletCash: 0,
		type: 'regular'
	};
	state.nextUserId += 1;
	state.users.push(user);
	return user;
};

const addMessageLog = (state: DemoState, message: Omit<DemoMessageLog, 'id' | 'createdAt'>): DemoMessageLog => {
	const entry: DemoMessageLog = {
		id: randomId('msg'),
		createdAt: new Date().toISOString(),
		...message
	};
	state.messageLog.unshift(entry);
	if (state.messageLog.length > 200) {
		state.messageLog = state.messageLog.slice(0, 200);
	}
	return entry;
};

const readAuth = <T>(key: string): T | null => {
	if (!isBrowser()) {
		return null;
	}
	migrateLegacyKeys();
	const raw = localStorage.getItem(key);
	if (!raw) {
		return null;
	}
	try {
		return JSON.parse(raw) as T;
	} catch {
		return null;
	}
};

const writeAuth = <T>(key: string, value: T | null): void => {
	if (!isBrowser()) {
		return;
	}
	if (value === null) {
		localStorage.removeItem(key);
		return;
	}
	localStorage.setItem(key, JSON.stringify(value));
};

const amountFromCart = (cart: DemoCartItem[]): number => {
	return Number(cart.reduce((sum, item) => sum + item.price * item.cartValue, 0).toFixed(2));
};

const chargesFromAmount = (amount: number): number => {
	return Number((amount * 0.02).toFixed(2));
};

const totalFromAmount = (amount: number): number => {
	return Number((amount + chargesFromAmount(amount) + 3).toFixed(2));
};

const mapOrderForConsole = (order: DemoOrder): {
	orderId: number;
	orderTime: string;
	orderStatus: string;
	totalAmount: number;
	pickupCode: string;
	userMobile: string;
	orderItems: { image: string; name: string; quantity: number }[];
	additionalNotes: string;
} => {
	return {
		orderId: order.orderId,
		orderTime: order.createdAt,
		orderStatus: order.status === 'placed' ? 'new' : order.status,
		totalAmount: order.totalAmount,
		pickupCode: String(order.pickupCode),
		userMobile: order.mobNum,
		orderItems: order.items.map((item) => ({ image: item.image, name: item.name, quantity: item.quantity })),
		additionalNotes: order.notes
	};
};

export const resetDemoState = (): void => {
	const seed = createSeedState();
	writeState(seed, 'STATE_RESET', { reason: 'manual_reset' });
	writeAuth(CUSTOMER_AUTH_KEY, null);
	writeAuth(CONSOLE_AUTH_KEY, null);
};

export const subscribeDemoStateEvents = subscribeSyncEvents;

export const getStores = (): DemoStore[] => {
	return readState().stores;
};

export const getStoreById = (storeId: number): DemoStore | null => {
	return readState().stores.find((store) => store.storeId === storeId) ?? null;
};

export const updateStoreStatus = (storeId: number, status: DemoStoreStatus): DemoStore | null => {
	return updateState((state) => {
		const store = state.stores.find((entry) => entry.storeId === storeId);
		if (!store) {
			return null;
		}
		store.status = status;
		return store;
	}, 'STORE_STATUS_UPDATED', { storeId, status });
};

export const getMenuForStore = (storeId: number, includeUnavailable = false): DemoMenuItem[] => {
	const menu = readState().menu.filter((item) => item.storeId === storeId);
	if (includeUnavailable) {
		return menu;
	}
	return menu.filter((item) => item.availability);
};

export const getAllAvailableMenu = (): DemoMenuItem[] => {
	return readState().menu.filter((item) => item.availability);
};

export const createMenuItem = (
	storeId: number,
	item: Omit<DemoMenuItem, 'itemId' | 'storeId'>
): DemoMenuItem => {
	return updateState((state) => {
		const nextId = Math.max(...state.menu.map((entry) => entry.itemId), 0) + 1;
		const menuItem: DemoMenuItem = {
			itemId: nextId,
			storeId,
			...item
		};
		state.menu.push(menuItem);
		return menuItem;
	}, 'MENU_UPDATED', { storeId, action: 'create' });
};

export const updateMenuItem = (item: DemoMenuItem): DemoMenuItem | null => {
	return updateState((state) => {
		const idx = state.menu.findIndex((entry) => entry.itemId === item.itemId && entry.storeId === item.storeId);
		if (idx < 0) {
			return null;
		}
		state.menu[idx] = item;
		return item;
	}, 'MENU_UPDATED', { storeId: item.storeId, action: 'update', itemId: item.itemId });
};

export const updateMenuItemAvailability = (
	storeId: number,
	itemId: number,
	availability: boolean
): DemoMenuItem | null => {
	return updateState((state) => {
		const item = state.menu.find((entry) => entry.storeId === storeId && entry.itemId === itemId);
		if (!item) {
			return null;
		}
		item.availability = availability;
		if (!availability) {
			item.quantity = 0;
		}
		return item;
	}, 'MENU_UPDATED', { storeId, action: 'availability', itemId, availability });
};

export const getCustomerAuth = (): DemoCustomerAuth | null => {
	return readAuth<DemoCustomerAuth>(CUSTOMER_AUTH_KEY);
};

export const setCustomerAuth = (auth: DemoCustomerAuth | null): void => {
	writeAuth(CUSTOMER_AUTH_KEY, auth);
	emitSyncEvent('AUTH_UPDATED', { scope: 'customer', hasAuth: Boolean(auth) });
};

export const clearCustomerAuth = (): void => {
	setCustomerAuth(null);
};

export const getConsoleAuth = (): DemoConsoleAuth | null => {
	return readAuth<DemoConsoleAuth>(CONSOLE_AUTH_KEY);
};

export const setConsoleAuth = (auth: DemoConsoleAuth | null): void => {
	writeAuth(CONSOLE_AUTH_KEY, auth);
	emitSyncEvent('AUTH_UPDATED', { scope: 'console', hasAuth: Boolean(auth) });
};

export const clearConsoleAuth = (): void => {
	setConsoleAuth(null);
};

export const createOrderShareLink = (
	orderId: number,
	origin?: string
): { ok: boolean; link?: string; token?: string; expiresAt?: number; message?: string } => {
	if (!isBrowser()) {
		return { ok: false, message: 'Share links are only available in browser mode.' };
	}

	const order = getOrderDetail(orderId);
	if (!order) {
		return { ok: false, message: 'Order not found.' };
	}

	const now = Date.now();
	const token = randomId(`share-${orderId}`);
	const shareLinks = cleanupExpiredShareLinks(readShareLinks(), now);
	const expiresAt = now + DEMO_SHARE_TTL_MS;

	shareLinks[token] = {
		token,
		orderId,
		createdAt: now,
		expiresAt,
		deviceFingerprint: getDeviceFingerprint()
	};

	writeShareLinks(shareLinks);
	return {
		ok: true,
		token,
		expiresAt,
		link: `${getRuntimeOrigin(origin)}/customer/order/share/${token}`
	};
};

export const getSharedOrderDetail = (
	token: string
): {
	ok: boolean;
	message?: string;
	order?: NonNullable<ReturnType<typeof getOrderDetail>>;
	expiresAt?: number;
} => {
	if (!isBrowser()) {
		return { ok: false, message: DEMO_SHARE_LIMITATION_MESSAGE };
	}

	const now = Date.now();
	const shareLinks = cleanupExpiredShareLinks(readShareLinks(), now);
	writeShareLinks(shareLinks);

	const shareRecord = shareLinks[token];
	if (!shareRecord) {
		return { ok: false, message: DEMO_SHARE_LIMITATION_MESSAGE };
	}

	if (shareRecord.expiresAt <= now) {
		delete shareLinks[token];
		writeShareLinks(shareLinks);
		return { ok: false, message: 'This share link has expired. Please create a new one.' };
	}

	if (shareRecord.deviceFingerprint !== getDeviceFingerprint()) {
		return { ok: false, message: DEMO_SHARE_LIMITATION_MESSAGE };
	}

	const order = getOrderDetail(shareRecord.orderId);
	if (!order) {
		return { ok: false, message: 'Shared order is no longer available in this demo state.' };
	}

	return { ok: true, order, expiresAt: shareRecord.expiresAt };
};

export const getSessionById = (sessionId: string): DemoSession | null => {
	return readState().sessions.find((session) => session.sessionId === sessionId) ?? null;
};

export const sendDemoOtp = (
	mobNum: string
): { ok: boolean; otp: string; messageText: string; expiresAt: number } => {
	return updateState((state) => {
		const otp = DEFAULT_DEMO_OTP;
		const expiresAt = Date.now() + 5 * 60 * 1000;
		state.otps[mobNum] = { otp, expiresAt };
		const messageText = buildOtpMessage(mobNum, otp);
		addMessageLog(state, {
			type: 'otp',
			recipient: mobNum,
			channel: 'whatsapp',
			text: messageText
		});
		return {
			ok: true,
			otp,
			messageText,
			expiresAt
		};
	}, 'AUTH_UPDATED', { type: 'otp', mobNum });
};

const createSessionForMob = (state: DemoState, mobNum: string): DemoSession => {
	const user = ensureUser(state, mobNum);
	const session: DemoSession = {
		sessionId: createSessionId(),
		mobNum,
		name: user.name,
		startTime: new Date().toISOString()
	};
	state.sessions.push(session);
	return session;
};

export const loginWithOtp = (
	mobNum: string,
	otpInput: string
): { ok: boolean; message: string; auth?: DemoCustomerAuth } => {
	const result = updateState((state) => {
		const otp = state.otps[mobNum];
		if (!otp || otp.expiresAt < Date.now()) {
			return { ok: false, message: 'OTP expired. Please request a new OTP.' };
		}
		if (otpInput !== otp.otp) {
			return { ok: false, message: 'OTP is not valid.' };
		}
		delete state.otps[mobNum];
		const session = createSessionForMob(state, mobNum);
		return {
			ok: true,
			message: 'Login successful.',
			auth: {
				sessionId: session.sessionId,
				mobNum: session.mobNum,
				name: session.name
			}
		};
	}, 'AUTH_UPDATED', { type: 'otp-login', mobNum });

	if (result.ok && result.auth) {
		setCustomerAuth(result.auth);
	}

	return result;
};

export const sendLoginLink = (
	mobNum: string,
	origin?: string
): { ok: boolean; link: string; messageText: string; auth: DemoCustomerAuth } => {
	const output = updateState((state) => {
		const session = createSessionForMob(state, mobNum);
		const link = `${getRuntimeOrigin(origin)}/sso/${session.sessionId}`;
		const messageText = buildLoginLinkMessage(mobNum, link);
		addMessageLog(state, {
			type: 'login_link',
			recipient: mobNum,
			channel: 'whatsapp',
			text: messageText
		});
		return {
			ok: true,
			link,
			messageText,
			auth: {
				sessionId: session.sessionId,
				mobNum: session.mobNum,
				name: session.name
			}
		};
	}, 'AUTH_UPDATED', { type: 'link-login', mobNum });

	setCustomerAuth(output.auth);
	return output;
};

export const ensureCustomerSession = (): DemoCustomerAuth | null => {
	const auth = getCustomerAuth();
	if (!auth) {
		return null;
	}
	const session = getSessionById(auth.sessionId);
	if (!session) {
		clearCustomerAuth();
		return null;
	}
	return auth;
};

export const getCart = (sessionId: string): DemoCartItem[] => {
	const state = readState();
	return state.carts[sessionId] ? clone(state.carts[sessionId]) : [];
};

export const getCartNotes = (sessionId: string): string => {
	const state = readState();
	return state.cartNotes?.[sessionId] ?? '';
};

export const setCartNotes = (sessionId: string, notes: string): string => {
	return updateState((state) => {
		if (!state.cartNotes) {
			state.cartNotes = {};
		}
		const trimmed = notes.trim();
		if (!trimmed) {
			delete state.cartNotes[sessionId];
			return '';
		}
		state.cartNotes[sessionId] = trimmed;
		return state.cartNotes[sessionId];
	}, 'CART_UPDATED', { sessionId, notesUpdated: true });
};

export const setCart = (sessionId: string, cart: DemoCartItem[]): DemoCartItem[] => {
	return updateState((state) => {
		const nextCart = cart.filter((item) => item.cartValue > 0);
		state.carts[sessionId] = nextCart;
		if (!state.cartNotes) {
			state.cartNotes = {};
		}
		if (!nextCart.length) {
			delete state.cartNotes[sessionId];
		}
		return nextCart;
	}, 'CART_UPDATED', { sessionId });
};

export const clearCart = (sessionId: string): void => {
	updateState((state) => {
		delete state.carts[sessionId];
		if (state.cartNotes) {
			delete state.cartNotes[sessionId];
		}
	}, 'CART_UPDATED', { sessionId, cleared: true });
};

const createReceipt = (state: DemoState, order: DemoOrder, origin?: string): DemoReceipt => {
	const receiptId = `RCP${String(state.nextReceiptNumber).padStart(4, '0')}`;
	const transactionId = `TXN${String(state.nextReceiptNumber).padStart(5, '0')}`;
	state.nextReceiptNumber += 1;
	const receipt: DemoReceipt = {
		receiptId,
		orderId: order.orderId,
		createdAt: order.createdAt,
		amount: order.totalAmount,
		payStatus: order.payStatus,
		payMethod: order.payMethod,
		mobNum: order.mobNum,
		qrCode: `${getRuntimeOrigin(origin)}/receipt/view/${order.orderId}`,
		pickupCode: order.pickupCode,
		transactionId
	};
	state.receipts.push(receipt);
	return receipt;
};

export const placeOrderFromCart = (
	sessionId: string,
	options?: { notes?: string; payMethod?: string; origin?: string }
): { ok: boolean; message: string; orderId?: number } => {
	const result = updateState((state) => {
		const session = state.sessions.find((entry) => entry.sessionId === sessionId);
		if (!session) {
			return { ok: false, message: 'Session expired. Please login again.' };
		}
		const cart = state.carts[sessionId] ?? [];
		if (!cart.length) {
			return { ok: false, message: 'Cart is empty.' };
		}
		const amount = amountFromCart(cart);
		const charges = chargesFromAmount(amount);
		const totalAmount = totalFromAmount(amount);
		const createdAt = new Date().toISOString();
		const orderId = state.nextOrderId;
		state.nextOrderId += 1;
		const storedNotes = state.cartNotes?.[sessionId] ?? '';
		const noteText = options?.notes?.trim() ?? '';
		const orderNotes = noteText.length ? noteText : storedNotes;
		const order: DemoOrder = {
			orderId,
			status: 'placed',
			mobNum: session.mobNum,
			sessionId,
			amount,
			charges,
			payMethod: options?.payMethod ?? 'UPI',
			payStatus: 'pending',
			createdAt,
			pickupCode: Number(randomDigits(6)),
			notes: orderNotes,
			storeId: cart[0].storeId,
			totalAmount,
			items: cart.map((item) => ({
				itemId: item.itemId,
				name: item.name,
				image: item.image,
				quantity: item.cartValue,
				price: item.price
			}))
		};
		state.orders.unshift(order);
		createReceipt(state, order, options?.origin);
		delete state.carts[sessionId];
		if (state.cartNotes) {
			delete state.cartNotes[sessionId];
		}
		return { ok: true, message: 'Order placed successfully.', orderId };
	}, 'NEW_ORDER', { sessionId });

	return result;
};

export const listOrdersByMob = (mobNum: string): {
	orderId: number;
	items: number;
	itemList: { name: string; quantity: number }[];
	date: string;
	amount: number;
	status: string;
}[] => {
	return readState()
		.orders
		.filter((order) => order.mobNum === mobNum)
		.sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
		.map((order) => ({
			orderId: order.orderId,
			items: order.items.length,
			itemList: order.items.map((item) => ({ name: item.name, quantity: item.quantity })),
			date: order.createdAt,
			amount: order.totalAmount,
			status: order.status
		}));
};

export const getOrderDetail = (orderId: number): {
	orderId: number;
	status: string;
	mobNum: string;
	amount: number;
	charges: number;
	totalAmount: number;
	payMethod: string | null;
	payStatus: string;
	createdAt: string;
	pickupCode: number;
	transactionId: string;
	notes: string | null;
	items: { name: string; quantity: number; price: number; imgLink: string }[];
	store: { storeId: number; storeName: string };
} | null => {
	const state = readState();
	const order = state.orders.find((entry) => entry.orderId === orderId);
	if (!order) {
		return null;
	}
	const store = state.stores.find((entry) => entry.storeId === order.storeId);
	const receipt = state.receipts.find((entry) => entry.orderId === orderId);
	return {
		orderId: order.orderId,
		status: order.status,
		mobNum: order.mobNum,
		amount: order.amount,
		charges: order.charges,
		totalAmount: order.totalAmount,
		payMethod: order.payMethod,
		payStatus: order.payStatus,
		createdAt: order.createdAt,
		pickupCode: order.pickupCode,
		transactionId: receipt?.transactionId ?? '',
		notes: order.notes,
		items: order.items.map((item) => ({
			name: item.name,
			quantity: item.quantity,
			price: item.price,
			imgLink: item.image
		})),
		store: {
			storeId: order.storeId,
			storeName: store?.storeName ?? 'Unknown Store'
		}
	};
};

export const listReceiptsByMob = (mobNum: string): {
	receiptId: string;
	orderId: number;
	items: number;
	itemList: { name: string; quantity: number }[];
	time: string;
	amount: number;
	status: string;
	method: string;
}[] => {
	const state = readState();
	return state.receipts
		.filter((receipt) => receipt.mobNum === mobNum)
		.sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
		.map((receipt) => {
			const order = state.orders.find((entry) => entry.orderId === receipt.orderId);
			return {
				receiptId: receipt.receiptId,
				orderId: receipt.orderId,
				items: order?.items.length ?? 0,
				itemList:
					order?.items.map((item) => ({
						name: item.name,
						quantity: item.quantity
					})) ?? [],
				time: receipt.createdAt,
				amount: receipt.amount,
				status: receipt.payStatus,
				method: receipt.payMethod
			};
		});
};

export const getReceiptByOrderId = (orderId: number): {
	receiptId: string;
	orderId: number;
	createdAt: string;
	amount: number;
	payStatus: string;
	payMethod: string;
	mobNum: string;
	pickupCode: number;
	transactionId: string;
	order: {
		orderId: number;
		status: string;
		mobNum: string;
		amount: number;
		charges: number;
		payMethod: string;
		payStatus: string;
		createdAt: string;
		pickupCode: number;
		notes: string;
		items: { name: string; quantity: number; price: number; imgLink: string }[];
		store: { storeId: number; storeName: string };
	};
} | null => {
	const state = readState();
	const receipt = state.receipts.find((entry) => entry.orderId === orderId);
	const order = getOrderDetail(orderId);
	if (!receipt || !order) {
		return null;
	}
	return {
		receiptId: receipt.receiptId,
		orderId: receipt.orderId,
		createdAt: receipt.createdAt,
		amount: receipt.amount,
		payStatus: receipt.payStatus,
		payMethod: receipt.payMethod,
		mobNum: receipt.mobNum,
		pickupCode: receipt.pickupCode,
		transactionId: receipt.transactionId,
		order: {
			orderId: order.orderId,
			status: order.status,
			mobNum: order.mobNum,
			amount: order.amount,
			charges: order.charges,
			payMethod: order.payMethod ?? 'UPI',
			payStatus: order.payStatus,
			createdAt: order.createdAt,
			pickupCode: order.pickupCode,
			notes: order.notes ?? '',
			items: order.items,
			store: order.store
		}
	};
};

export const listStoreOrdersToday = (storeId: number): ReturnType<typeof mapOrderForConsole>[] => {
	return readState()
		.orders
		.filter((order) => order.storeId === storeId)
		.filter((order) => order.status.toLowerCase() !== 'completed')
		.sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
		.map(mapOrderForConsole);
};

export const listStoreCompletedOrdersToday = (storeId: number): ReturnType<typeof mapOrderForConsole>[] => {
	return readState()
		.orders
		.filter((order) => order.storeId === storeId)
		.filter((order) => order.status.toLowerCase() === 'completed')
		.sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1))
		.map(mapOrderForConsole);
};

export const updateOrderStatus = (
	orderId: number,
	status: DemoOrderStatus
): { ok: boolean; message: string; messageText?: string } => {
	return updateState((state) => {
		const order = state.orders.find((entry) => entry.orderId === orderId);
		if (!order) {
			return { ok: false, message: 'Order not found.' };
		}
		order.status = status;
		if (status === 'Completed') {
			order.payStatus = 'completed';
		}
		const receipt = state.receipts.find((entry) => entry.orderId === orderId);
		if (receipt && status === 'Completed') {
			receipt.payStatus = 'completed';
		}
		const messageText = buildOrderStatusMessage(order, status);
		addMessageLog(state, {
			type: 'order_status',
			recipient: order.mobNum,
			channel: 'whatsapp',
			text: messageText
		});
		return { ok: true, message: 'Order status updated.', messageText };
	}, 'ORDER_STATUS_UPDATED', { orderId, status });
};

export const listMessageLog = (): DemoMessageLog[] => {
	return readState().messageLog;
};

export const getLastMessage = (): DemoMessageLog | null => {
	const list = readState().messageLog;
	return list.length > 0 ? list[0] : null;
};

export const createSyntheticOrder = (storeId: number): { orderId: number } | null => {
	return updateState((state) => {
		const store = state.stores.find((entry) => entry.storeId === storeId);
		if (!store || store.status !== 'open') {
			return null;
		}
		const menu = state.menu.filter((item) => item.storeId === storeId && item.availability);
		if (menu.length < 2) {
			return null;
		}
		const user = state.users[Math.floor(Math.random() * state.users.length)];
		const itemA = menu[Math.floor(Math.random() * menu.length)];
		const itemB = menu[Math.floor(Math.random() * menu.length)];
		const lines = [
			{ item: itemA, quantity: 1 + Math.floor(Math.random() * 2) },
			{ item: itemB, quantity: 1 }
		];
		const amount = Number(lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0).toFixed(2));
		const order: DemoOrder = {
			orderId: state.nextOrderId,
			status: 'placed',
			mobNum: user.mobNum,
			sessionId: createSessionId(),
			amount,
			charges: chargesFromAmount(amount),
			payMethod: 'UPI',
			payStatus: 'pending',
			createdAt: new Date().toISOString(),
			pickupCode: Number(randomDigits(6)),
			notes: '',
			storeId,
			totalAmount: totalFromAmount(amount),
			items: lines.map((line) => ({
				itemId: line.item.itemId,
				name: line.item.name,
				image: line.item.image,
				quantity: line.quantity,
				price: line.item.price
			}))
		};
		state.nextOrderId += 1;
		state.orders.unshift(order);
		createReceipt(state, order);
		state.lastSyntheticOrderAt = new Date().toISOString();
		return { orderId: order.orderId };
	}, 'NEW_ORDER', { storeId, synthetic: true });
};

export const startSyntheticOrderFeed = (storeId: number, intervalMs = 60000): (() => void) => {
	if (!isBrowser()) {
		return () => undefined;
	}
	const timer = window.setInterval(() => {
		const shouldGenerate = Math.random() >= 0.6;
		if (!shouldGenerate) {
			return;
		}
		createSyntheticOrder(storeId);
	}, intervalMs);
	return () => {
		window.clearInterval(timer);
	};
};
