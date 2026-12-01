export const Events = {
  // UI update events
  UI_UPDATE_TEXT: 'ui:update:text',
  UI_UPDATE_CLASS: 'ui:update:class',
  UI_UPDATE_STYLE: 'ui:update:style',
  UI_SHOW: 'ui:show',
  UI_HIDE: 'ui:hide',
  UI_TOGGLE: 'ui:toggle',

  // Element change events
  ELEMENT_CHANGE: 'element:change',
  ELEMENT_ATTRIBUTE: 'element:attribute',
  ELEMENT_REPLACE: 'element:replace',

  // App/business events
  USER_LOGIN: 'user:login',
  USER_LOGOUT: 'user:logout',
  DATA_LOADED: 'data:loaded',
  NOTIFICATION: 'notification:show',
};

class EventManager {
    listeners: any
    eventHistory: any
    debug: any
    constructor() {
        this.listeners = new Map(); // eventName -> Set of callbacks
        this.eventHistory = [];     // optional: track emitted events
        this.debug = false;
    }

    /**
     * Subscribe to an event
     * @param {string} eventName
     * @param {Function} callback
     * @returns {Function} unsubscribe function
     */
    on(eventName: string, callback: any) {
        if (!this.listeners.has(eventName)) {
            this.listeners.set(eventName, new Set());
        }
        this.listeners.get(eventName).add(callback);

        // Return unsubscribe fn for convenience
        return () => this.off(eventName, callback);
    }

    /**
     * Subscribe once
     */
    once(eventName: string, callback: any) {
        const wrapper = (...args: any) => {
            this.off(eventName, wrapper);
            callback(...args);
        };
        return this.on(eventName, wrapper);
    }

    /**
     * Unsubscribe
     */
    off(eventName: string, callback: any) {
        const set = this.listeners.get(eventName);
        if (!set) return;
        set.delete(callback);
        if (set.size === 0) this.listeners.delete(eventName);
    }

    /**
     * Emit an event
     * @param {string} eventName
     * @param {*} payload
     */
    emit(eventName: string, payload: any) {
        const entry = { eventName, payload, timestamp: Date.now() };
        this.eventHistory.push(entry);
        if (this.debug) console.log('[EventManager] emit:', eventName, payload);

        const set = this.listeners.get(eventName);
        if (set) {
            set.forEach((cb: any) => {
                try {
                    cb(payload);
                } catch (err) {
                    console.error(`[EventManager] Error in listener for "${eventName}":`, err);
                }
            });
        }

        // Also notify wildcard listeners
        const wildcard = this.listeners.get('*');
        if (wildcard) {
            wildcard.forEach((cb: any) => cb({ eventName, payload }));
        }
    }

    clear(eventName: string) {
        if (eventName) this.listeners.delete(eventName);
        else this.listeners.clear();
    }

    getHistory(eventName: string) {
        return eventName
            ? this.eventHistory.filter((e:any) => e.eventName === eventName)
            : [...this.eventHistory];
    }
}

// Singleton export
export const eventManager = new EventManager();