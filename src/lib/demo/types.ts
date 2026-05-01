export type DemoStoreStatus = 'open' | 'closed';

export interface DemoStore {
	storeId: number;
	storeName: string;
	status: DemoStoreStatus;
	address: string;
	phone: string;
}

export interface DemoMenuItem {
	itemId: number;
	name: string;
	price: number;
	calories: number | null;
	image: string;
	description: string;
	category: string;
	storeId: number;
	quantity: number;
	ingredients: string;
	availability: boolean;
}

export interface DemoCartItem {
	itemId: number;
	name: string;
	price: number;
	category: string;
	storeId: number;
	description: string;
	image: string;
	cartValue: number;
}

export interface DemoOrderLineItem {
	itemId: number;
	name: string;
	image: string;
	quantity: number;
	price: number;
}

export type DemoOrderStatus = 'placed' | 'Pending' | 'Waiting' | 'Completed' | 'Failed' | 'Cancelled';

export interface DemoOrder {
	orderId: number;
	status: DemoOrderStatus;
	mobNum: string;
	sessionId: string;
	amount: number;
	charges: number;
	payMethod: string;
	payStatus: 'pending' | 'completed' | 'failed';
	createdAt: string;
	pickupCode: number;
	notes: string;
	storeId: number;
	totalAmount: number;
	items: DemoOrderLineItem[];
}

export interface DemoReceipt {
	receiptId: string;
	orderId: number;
	createdAt: string;
	amount: number;
	payStatus: 'pending' | 'completed' | 'failed';
	payMethod: string;
	mobNum: string;
	qrCode: string;
	pickupCode: number;
	transactionId: string;
}

export interface DemoUser {
	userId: number;
	mobNum: string;
	name: string;
	email?: string;
	walletCash: number;
	type: string;
}

export interface DemoSession {
	sessionId: string;
	mobNum: string;
	name: string;
	startTime: string;
}

export interface DemoOtpRecord {
	otp: string;
	expiresAt: number;
}

export type DemoMessageType = 'otp' | 'login_link' | 'order_status';

export interface DemoMessageLog {
	id: string;
	type: DemoMessageType;
	recipient: string;
	channel: 'whatsapp' | 'sms';
	text: string;
	createdAt: string;
}

export interface DemoConsoleAuth {
	storeId: number;
	storeName: string;
	loggedInAt: string;
}

export interface DemoCustomerAuth {
	sessionId: string;
	mobNum: string;
	name: string;
}

export interface DemoState {
	version: number;
	stores: DemoStore[];
	menu: DemoMenuItem[];
	users: DemoUser[];
	sessions: DemoSession[];
	otps: Record<string, DemoOtpRecord>;
	carts: Record<string, DemoCartItem[]>;
	cartNotes: Record<string, string>;
	orders: DemoOrder[];
	receipts: DemoReceipt[];
	messageLog: DemoMessageLog[];
	nextOrderId: number;
	nextReceiptNumber: number;
	nextUserId: number;
	lastSyntheticOrderAt: string | null;
}

export type DemoSyncEventType =
	| 'AUTH_UPDATED'
	| 'CART_UPDATED'
	| 'NEW_ORDER'
	| 'ORDER_STATUS_UPDATED'
	| 'MENU_UPDATED'
	| 'STORE_STATUS_UPDATED'
	| 'STATE_RESET';

export interface DemoSyncEvent {
	id: string;
	type: DemoSyncEventType;
	at: number;
	payload?: Record<string, unknown>;
}
