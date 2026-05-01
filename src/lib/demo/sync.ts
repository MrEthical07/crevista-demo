import type { DemoSyncEvent, DemoSyncEventType } from './types';

const CHANNEL_NAME = 'crevista-demo-sync-v1';
const LEGACY_CHANNEL_NAME = 'brewhub-demo-sync-v1';
const STORAGE_EVENT_KEY = 'crevista-demo-sync-event-v1';
const LEGACY_STORAGE_EVENT_KEY = 'brewhub-demo-sync-event-v1';

let syncChannel: BroadcastChannel | null = null;
let legacySyncChannel: BroadcastChannel | null = null;

const canUseBrowserApis = (): boolean => {
	return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
};

const createEvent = (type: DemoSyncEventType, payload?: Record<string, unknown>): DemoSyncEvent => {
	return {
		id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
		type,
		at: Date.now(),
		payload
	};
};

const getPrimaryChannel = (): BroadcastChannel | null => {
	if (!canUseBrowserApis()) {
		return null;
	}
	if (!syncChannel) {
		syncChannel = new BroadcastChannel(CHANNEL_NAME);
	}
	return syncChannel;
};

const getLegacyChannel = (): BroadcastChannel | null => {
	if (!canUseBrowserApis()) {
		return null;
	}
	if (!legacySyncChannel) {
		legacySyncChannel = new BroadcastChannel(LEGACY_CHANNEL_NAME);
	}
	return legacySyncChannel;
};

export const emitSyncEvent = (type: DemoSyncEventType, payload?: Record<string, unknown>): void => {
	if (!canUseBrowserApis()) {
		return;
	}
	const event = createEvent(type, payload);
	localStorage.setItem(STORAGE_EVENT_KEY, JSON.stringify(event));
	localStorage.setItem(LEGACY_STORAGE_EVENT_KEY, JSON.stringify(event));
	const channel = getPrimaryChannel();
	const legacyChannel = getLegacyChannel();
	if (channel) {
		channel.postMessage(event);
	}
	if (legacyChannel) {
		legacyChannel.postMessage(event);
	}
};

export const subscribeSyncEvents = (listener: (event: DemoSyncEvent) => void): (() => void) => {
	if (!canUseBrowserApis()) {
		return () => undefined;
	}

	const onStorage = (event: StorageEvent): void => {
		if ((event.key !== STORAGE_EVENT_KEY && event.key !== LEGACY_STORAGE_EVENT_KEY) || !event.newValue) {
			return;
		}
		try {
			listener(JSON.parse(event.newValue) as DemoSyncEvent);
		} catch {
			// ignore malformed events
		}
	};

	const channel = getPrimaryChannel();
	const legacyChannel = getLegacyChannel();
	const onChannelMessage = (messageEvent: MessageEvent<DemoSyncEvent>): void => {
		listener(messageEvent.data);
	};

	window.addEventListener('storage', onStorage);
	if (channel) {
		channel.addEventListener('message', onChannelMessage);
	}
	if (legacyChannel) {
		legacyChannel.addEventListener('message', onChannelMessage);
	}

	return () => {
		window.removeEventListener('storage', onStorage);
		if (channel) {
			channel.removeEventListener('message', onChannelMessage);
		}
		if (legacyChannel) {
			legacyChannel.removeEventListener('message', onChannelMessage);
		}
	};
};
