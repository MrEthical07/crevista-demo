import type { DemoOrder, DemoOrderStatus } from './types';

export const toIndianMobile = (mobNum: string): string => {
	if (mobNum.startsWith('+91')) {
		return mobNum;
	}
	return `+91${mobNum}`;
};

export const buildOtpMessage = (mobNum: string, otp: string): string => {
	return `WhatsApp to ${toIndianMobile(mobNum)}: Your Crevista demo OTP is ${otp}. It is valid for 5 minutes.`;
};

export const buildLoginLinkMessage = (mobNum: string, loginLink: string): string => {
	return `WhatsApp to ${toIndianMobile(mobNum)}: Use this secure demo link to login - ${loginLink}`;
};

export const buildOrderStatusMessage = (order: DemoOrder, status: DemoOrderStatus): string => {
	if (status === 'Pending') {
		return `WhatsApp to ${toIndianMobile(order.mobNum)}: Your order #${order.orderId} is now being prepared at Crevista. We will notify you when it is ready.`;
	}
	if (status === 'Waiting') {
		return `WhatsApp to ${toIndianMobile(order.mobNum)}: Your order #${order.orderId} is ready for pickup. Please show pickup code ${order.pickupCode} at the counter.`;
	}
	if (status === 'Completed') {
		return `WhatsApp to ${toIndianMobile(order.mobNum)}: Your order #${order.orderId} has been marked as picked up. Thank you for visiting Crevista.`;
	}
	if (status === 'Failed') {
		return `WhatsApp to ${toIndianMobile(order.mobNum)}: We are sorry, order #${order.orderId} could not be completed. Please place a new order.`;
	}
	if (status === 'Cancelled') {
		return `WhatsApp to ${toIndianMobile(order.mobNum)}: Your order #${order.orderId} has been cancelled.`;
	}
	return `WhatsApp to ${toIndianMobile(order.mobNum)}: Order #${order.orderId} status has changed to ${status}.`;
};
