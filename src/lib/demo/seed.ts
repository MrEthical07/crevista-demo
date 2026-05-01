import type { DemoMenuItem, DemoOrder, DemoReceipt, DemoState, DemoStore, DemoUser } from './types';

export const DEMO_STATE_VERSION = 1;
export const DEFAULT_DEMO_OTP = '123456';

const IMAGE_BY_CATEGORY: Record<string, string> = {
	Beverages: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=480&h=320&q=80',
	Parathas: 'https://images.unsplash.com/photo-1673609025223-e3772ab0d7f8?auto=format&fit=crop&w=480&h=320&q=80',
	Sandwiches: 'https://images.unsplash.com/photo-1528736235302-52922df5c122?auto=format&fit=crop&w=480&h=320&q=80',
	'South Indian': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=480&h=320&q=80',
	'Rice and Biryani': 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=480&h=320&q=80',
	Desserts: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=480&h=320&q=80',
	Momos: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=480&h=320&q=80',
	Pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=480&h=320&q=80',
	Burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=480&h=320&q=80',
	Pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=480&h=320&q=80',
	Fries: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=480&h=320&q=80',
	Wraps: 'https://images.unsplash.com/photo-1640702479770-7877e2ee9f41?auto=format&fit=crop&w=480&h=320&q=80'
};

const IMAGE_BY_ITEM: Record<string, string> = {
	'Masala Chai': 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=480&h=320&q=80',
	'Cold Coffee': 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=480&h=320&q=80',
	'Aloo Paratha': 'https://images.unsplash.com/photo-1666001205337-3b5d4d2ccdc5?auto=format&fit=crop&w=480&h=320&q=80',
	'Paneer Paratha': 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=480&h=320&q=80',
	'Grilled Cheese Sandwich': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=480&h=320&q=80',
	'Paneer Tikka Sandwich': 'https://images.unsplash.com/photo-1539252554453-80ab65ce3586?auto=format&fit=crop&w=480&h=320&q=80',
	'Idli Sambar': 'https://images.unsplash.com/photo-1630409346824-4f0e7b080087?auto=format&fit=crop&w=480&h=320&q=80',
	'Masala Dosa': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=480&h=320&q=80',
	'Veg Biryani Bowl': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=480&h=320&q=80',
	'Jeera Rice Combo': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=480&h=320&q=80',
	'Chocolate Brownie': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=480&h=320&q=80',
	'Gulab Jamun (2 pcs)': 'https://images.unsplash.com/photo-1605197161470-5b0f7f765f1c?auto=format&fit=crop&w=480&h=320&q=80',
	'Steamed Veg Momos': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=480&h=320&q=80',
	'Tandoori Momos': 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=480&h=320&q=80',
	'Margherita Pizza': 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=480&h=320&q=80',
	'Farmhouse Pizza': 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=480&h=320&q=80',
	'Classic Veg Burger': 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=480&h=320&q=80',
	'Smoky Chicken Burger': 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?auto=format&fit=crop&w=480&h=320&q=80',
	'Arrabbiata Penne': 'https://images.unsplash.com/photo-1622973536968-3ead9e780960?auto=format&fit=crop&w=480&h=320&q=80',
	'Creamy Alfredo Pasta': 'https://images.unsplash.com/photo-1645112411341-6c4fd023882c?auto=format&fit=crop&w=480&h=320&q=80',
	'Peri Peri Loaded Fries': 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=480&h=320&q=80',
	'Paneer Tikka Wrap': 'https://images.unsplash.com/photo-1530469912745-a215c6b256ea?auto=format&fit=crop&w=480&h=320&q=80',
	'Blueberry Cheesecake Slice': 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=480&h=320&q=80'
};

const STORES: DemoStore[] = [
	{
		storeId: 1,
		storeName: 'Crevista Cafe - FC Road, Pune',
		status: 'open',
		address: 'Survey No 12, FC Road, Shivajinagar, Pune 411005',
		phone: '+91 97660 12345'
	},
	{
		storeId: 2,
		storeName: 'Crevista Cafe - Hinjawadi Phase 1, Pune',
		status: 'open',
		address: 'Rajiv Gandhi Infotech Park, Hinjawadi, Pune 411057',
		phone: '+91 97660 22345'
	},
	{
		storeId: 3,
		storeName: 'Crevista Cafe - Kothrud, Pune',
		status: 'open',
		address: 'Paud Road, Kothrud, Pune 411038',
		phone: '+91 97660 32345'
	}
];

const USERS: DemoUser[] = [
	{ userId: 1, mobNum: '9876543210', name: 'Aarav Kulkarni', email: 'aarav.kulkarni@gmail.com', walletCash: 650, type: 'regular' },
	{ userId: 2, mobNum: '9766011122', name: 'Sneha Patil', email: 'sneha.patil@gmail.com', walletCash: 1200, type: 'vip' },
	{ userId: 3, mobNum: '9822044455', name: 'Rohan Deshmukh', email: 'rohan.deshmukh@gmail.com', walletCash: 480, type: 'regular' },
	{ userId: 4, mobNum: '9090909090', name: 'Priya Joshi', email: 'priya.joshi@gmail.com', walletCash: 800, type: 'regular' }
];

type BaseItem = {
	name: string;
	price: number;
	calories: number;
	description: string;
	category: string;
	ingredients: string;
};

const BASE_MENU: BaseItem[] = [
	{
		name: 'Masala Chai',
		price: 35,
		calories: 90,
		description: 'Kadak masala chai made with ginger and cardamom.',
		category: 'Beverages',
		ingredients: 'Tea leaves, milk, ginger, cardamom'
	},
	{
		name: 'Cold Coffee',
		price: 120,
		calories: 210,
		description: 'Creamy cold coffee topped with froth.',
		category: 'Beverages',
		ingredients: 'Coffee, milk, sugar, ice'
	},
	{
		name: 'Aloo Paratha',
		price: 95,
		calories: 320,
		description: 'Stuffed paratha served with curd and pickle.',
		category: 'Parathas',
		ingredients: 'Wheat flour, potato, butter, spices'
	},
	{
		name: 'Paneer Paratha',
		price: 120,
		calories: 360,
		description: 'Paratha with fresh paneer and green chutney.',
		category: 'Parathas',
		ingredients: 'Wheat flour, paneer, coriander, butter'
	},
	{
		name: 'Grilled Cheese Sandwich',
		price: 130,
		calories: 330,
		description: 'Toasted sandwich with gooey cheese filling.',
		category: 'Sandwiches',
		ingredients: 'Bread, cheese, butter, herbs'
	},
	{
		name: 'Paneer Tikka Sandwich',
		price: 155,
		calories: 370,
		description: 'Smoky paneer tikka in a multi-grain sandwich.',
		category: 'Sandwiches',
		ingredients: 'Paneer, bread, capsicum, tikka masala'
	},
	{
		name: 'Idli Sambar',
		price: 90,
		calories: 250,
		description: 'Soft idlis with hot sambar and chutney.',
		category: 'South Indian',
		ingredients: 'Rice batter, lentils, coconut chutney'
	},
	{
		name: 'Masala Dosa',
		price: 130,
		calories: 310,
		description: 'Crispy dosa with spicy potato bhaji.',
		category: 'South Indian',
		ingredients: 'Rice batter, potato, curry leaves'
	},
	{
		name: 'Veg Biryani Bowl',
		price: 190,
		calories: 430,
		description: 'Fragrant basmati rice with vegetables and raita.',
		category: 'Rice and Biryani',
		ingredients: 'Basmati rice, vegetables, biryani masala'
	},
	{
		name: 'Jeera Rice Combo',
		price: 160,
		calories: 360,
		description: 'Jeera rice served with dal tadka.',
		category: 'Rice and Biryani',
		ingredients: 'Basmati rice, cumin, ghee, dal'
	},
	{
		name: 'Chocolate Brownie',
		price: 110,
		calories: 290,
		description: 'Warm brownie with chocolate drizzle.',
		category: 'Desserts',
		ingredients: 'Cocoa, flour, butter, sugar'
	},
	{
		name: 'Gulab Jamun (2 pcs)',
		price: 80,
		calories: 240,
		description: 'Soft gulab jamun served warm.',
		category: 'Desserts',
		ingredients: 'Khoya, sugar syrup, cardamom'
	},
	{
		name: 'Steamed Veg Momos',
		price: 125,
		calories: 260,
		description: 'Steamed momos with spicy chutney.',
		category: 'Momos',
		ingredients: 'Flour, mixed vegetables, garlic'
	},
	{
		name: 'Tandoori Momos',
		price: 150,
		calories: 320,
		description: 'Momos tossed in tandoori masala.',
		category: 'Momos',
		ingredients: 'Momos, yogurt, tandoori spices'
	},
	{
		name: 'Margherita Pizza',
		price: 249,
		calories: 520,
		description: 'Stone-baked pizza with tomato sauce and mozzarella.',
		category: 'Pizza',
		ingredients: 'Pizza dough, tomato, mozzarella, basil'
	},
	{
		name: 'Farmhouse Pizza',
		price: 319,
		calories: 610,
		description: 'Loaded pizza with capsicum, olives and sweet corn.',
		category: 'Pizza',
		ingredients: 'Pizza dough, mozzarella, vegetables, herbs'
	},
	{
		name: 'Classic Veg Burger',
		price: 169,
		calories: 480,
		description: 'Crispy veg patty burger with lettuce and sauce.',
		category: 'Burgers',
		ingredients: 'Burger bun, veg patty, lettuce, mayo'
	},
	{
		name: 'Smoky Chicken Burger',
		price: 199,
		calories: 560,
		description: 'Grilled chicken burger with smoky sauce.',
		category: 'Burgers',
		ingredients: 'Burger bun, chicken patty, lettuce, smoky sauce'
	},
	{
		name: 'Arrabbiata Penne',
		price: 229,
		calories: 510,
		description: 'Penne pasta in spicy arrabbiata sauce.',
		category: 'Pasta',
		ingredients: 'Penne, tomato, garlic, chili flakes, olive oil'
	},
	{
		name: 'Creamy Alfredo Pasta',
		price: 249,
		calories: 590,
		description: 'Creamy alfredo pasta with herbs and parmesan.',
		category: 'Pasta',
		ingredients: 'Penne, cream, garlic, parmesan, herbs'
	},
	{
		name: 'Peri Peri Loaded Fries',
		price: 169,
		calories: 430,
		description: 'Crisp fries tossed in peri peri seasoning.',
		category: 'Fries',
		ingredients: 'Potato fries, peri peri seasoning, herbs'
	},
	{
		name: 'Paneer Tikka Wrap',
		price: 199,
		calories: 470,
		description: 'Soft wrap filled with paneer tikka and greens.',
		category: 'Wraps',
		ingredients: 'Tortilla, paneer, onion, bell peppers, sauce'
	},
	{
		name: 'Blueberry Cheesecake Slice',
		price: 175,
		calories: 360,
		description: 'Creamy cheesecake topped with blueberry compote.',
		category: 'Desserts',
		ingredients: 'Cream cheese, biscuit base, blueberry compote'
	}
];

const createMenu = (): DemoMenuItem[] => {
	const menu: DemoMenuItem[] = [];
	let itemId = 1;

	for (const store of STORES) {
		for (const item of BASE_MENU) {
			const availability = !(store.storeId === 2 && (item.name === 'Jeera Rice Combo' || item.name === 'Gulab Jamun (2 pcs)'));
			const quantityBase = store.storeId === 2 ? 18 : store.storeId === 3 ? 14 : 20;
			menu.push({
				itemId,
				name: item.name,
				price: item.price,
				calories: item.calories,
				image: IMAGE_BY_ITEM[item.name] ?? IMAGE_BY_CATEGORY[item.category] ?? IMAGE_BY_CATEGORY.Beverages,
				description: item.description,
				category: item.category,
				storeId: store.storeId,
				quantity: availability ? quantityBase : 0,
				ingredients: item.ingredients,
				availability
			});
			itemId += 1;
		}
	}

	return menu;
};

const nowIso = () => new Date().toISOString();

const createSeedOrders = (menu: DemoMenuItem[]): { orders: DemoOrder[]; receipts: DemoReceipt[] } => {
	const storeOneItems = menu.filter((item) => item.storeId === 1);
	const storeTwoItems = menu.filter((item) => item.storeId === 2);
	const storeThreeItems = menu.filter((item) => item.storeId === 3);

	const orderTemplates = [
		{
			orderId: 1001,
			status: 'Completed' as const,
			mobNum: '9876543210',
			sessionId: 'seed-session-1',
			storeId: 1,
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
			pickupCode: 4521,
			notes: 'Less sugar in coffee',
			lines: [
				{ item: storeOneItems[1], quantity: 1 },
				{ item: storeOneItems[4], quantity: 1 }
			]
		},
		{
			orderId: 1002,
			status: 'Waiting' as const,
			mobNum: '9766011122',
			sessionId: 'seed-session-2',
			storeId: 2,
			createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
			pickupCode: 7834,
			notes: 'Extra chutney',
			lines: [
				{ item: storeTwoItems[6], quantity: 2 },
				{ item: storeTwoItems[12], quantity: 1 }
			]
		},
		{
			orderId: 1003,
			status: 'Pending' as const,
			mobNum: '9822044455',
			sessionId: 'seed-session-3',
			storeId: 3,
			createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
			pickupCode: 6215,
			notes: 'No onion',
			lines: [
				{ item: storeThreeItems[2], quantity: 1 },
				{ item: storeThreeItems[8], quantity: 1 },
				{ item: storeThreeItems[10], quantity: 1 }
			]
		},
		{
			orderId: 1004,
			status: 'placed' as const,
			mobNum: '9090909090',
			sessionId: 'seed-session-4',
			storeId: 1,
			createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
			pickupCode: 3421,
			notes: '',
			lines: [
				{ item: storeOneItems[0], quantity: 2 },
				{ item: storeOneItems[9], quantity: 1 }
			]
		}
	];

	const orders: DemoOrder[] = orderTemplates.map((template) => {
		const amount = Number(
			template.lines
				.reduce((sum, line) => sum + line.item.price * line.quantity, 0)
				.toFixed(2)
		);
		const charges = Number((amount * 0.02).toFixed(2));
		const totalAmount = Number((amount + charges + 3).toFixed(2));
		return {
			orderId: template.orderId,
			status: template.status,
			mobNum: template.mobNum,
			sessionId: template.sessionId,
			amount,
			charges,
			payMethod: 'UPI',
			payStatus: template.status === 'Completed' ? 'completed' : 'pending',
			createdAt: template.createdAt,
			pickupCode: template.pickupCode,
			notes: template.notes,
			storeId: template.storeId,
			totalAmount,
			items: template.lines.map((line) => ({
				itemId: line.item.itemId,
				name: line.item.name,
				image: line.item.image,
				quantity: line.quantity,
				price: line.item.price
			}))
		};
	});

	const receipts: DemoReceipt[] = orders.map((order, index) => ({
		receiptId: `RCP${String(index + 1).padStart(4, '0')}`,
		orderId: order.orderId,
		createdAt: order.createdAt,
		amount: order.totalAmount,
		payStatus: order.payStatus,
		payMethod: order.payMethod,
		mobNum: order.mobNum,
		qrCode: `https://demo.crevista.in/receipt/${order.orderId}`,
		pickupCode: order.pickupCode,
		transactionId: `TXN${String(index + 1).padStart(5, '0')}`
	}));

	return { orders, receipts };
};

export const createSeedState = (): DemoState => {
	const menu = createMenu();
	const { orders, receipts } = createSeedOrders(menu);
	return {
		version: DEMO_STATE_VERSION,
		stores: STORES,
		menu,
		users: USERS,
		sessions: [],
		otps: {},
		carts: {},
		cartNotes: {},
		orders,
		receipts,
		messageLog: [],
		nextOrderId: 1005,
		nextReceiptNumber: 5,
		nextUserId: USERS.length + 1,
		lastSyntheticOrderAt: nowIso()
	};
};
