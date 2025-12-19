
const DB_NAME = 'ArtGalleryDB';
const STORE_NAME = 'gallery_projects';
const CONFIG_STORE = 'app_config';
const DB_VERSION = 2;

export const storage = {
  db: null as IDBDatabase | null,
  initPromise: null as Promise<IDBDatabase> | null,

  async init(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onupgradeneeded = (event) => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
        if (!db.objectStoreNames.contains(CONFIG_STORE)) {
          db.createObjectStore(CONFIG_STORE);
        }
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onerror = () => {
        this.initPromise = null;
        reject(request.error);
      };
    });

    return this.initPromise;
  },

  async saveGallery(gallery: any[]): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(Array.isArray(gallery) ? gallery : [], 'current_gallery');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  async loadGallery(): Promise<any[]> {
    try {
      const db = await this.init();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get('current_gallery');
        request.onsuccess = () => {
          const result = request.result;
          resolve(Array.isArray(result) ? result : []);
        };
        request.onerror = () => resolve([]);
      });
    } catch (e) {
      return [];
    }
  },

  async isFirstRun(): Promise<boolean> {
    const db = await this.init();
    return new Promise((resolve) => {
      const transaction = db.transaction(CONFIG_STORE, 'readonly');
      const store = transaction.objectStore(CONFIG_STORE);
      const request = store.get('initialized');
      request.onsuccess = () => resolve(!request.result);
      request.onerror = () => resolve(true);
    });
  },

  async setInitialized(): Promise<void> {
    const db = await this.init();
    const transaction = db.transaction(CONFIG_STORE, 'readwrite');
    transaction.objectStore(CONFIG_STORE).put(true, 'initialized');
  },

  async saveLogo(logo: string): Promise<void> {
    localStorage.setItem('site_logo_fast_cache', logo);
    const db = await this.init();
    const transaction = db.transaction(CONFIG_STORE, 'readwrite');
    transaction.objectStore(CONFIG_STORE).put(logo, 'site_logo');
  },

  async loadLogo(): Promise<string | null> {
    const db = await this.init();
    return new Promise((resolve) => {
      const transaction = db.transaction(CONFIG_STORE, 'readonly');
      const store = transaction.objectStore(CONFIG_STORE);
      const request = store.get('site_logo');
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  },

  async saveAvatar(avatar: string): Promise<void> {
    localStorage.setItem('site_avatar_cache', avatar);
    const db = await this.init();
    const transaction = db.transaction(CONFIG_STORE, 'readwrite');
    transaction.objectStore(CONFIG_STORE).put(avatar, 'site_avatar');
  },

  async loadAvatar(): Promise<string | null> {
    const db = await this.init();
    return new Promise((resolve) => {
      const transaction = db.transaction(CONFIG_STORE, 'readonly');
      const store = transaction.objectStore(CONFIG_STORE);
      const request = store.get('site_avatar');
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }
};
