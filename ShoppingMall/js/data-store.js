import { getFirebaseDb, isFirebaseConfigured } from './firebase-config.js';

const PRODUCTS_KEY = 'mall-products';
const ORDERS_KEY = 'mall-orders';

export const ORDER_STATUSES = ['주문접수', '입금대기', '결제완료', '배송준비', '배송중', '완료', '취소'];

const DEFAULT_PRODUCTS = [
  {
    id: 'default-basic-intensive-3',
    name: '기초 집중반 4개월 과정 주3일',
    price: 500000,
    discountPrice: 500000,
    category: '회원권',
    description: '처음 시작하는 수련생을 위한 4개월 기초 집중반입니다. 주3일 수련 기준이며 입관비 30,000원, 도복비 70,000원은 별도입니다.',
    imageUrl: 'image/MainImage2.png',
    stock: 99,
    status: '판매중',
    order: 1,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-basic-intensive-2',
    name: '기초 집중반 4개월 과정 주2일',
    price: 450000,
    discountPrice: 450000,
    category: '회원권',
    description: '처음 시작하는 수련생을 위한 4개월 기초 집중반입니다. 주2일 수련 기준이며 입관비 30,000원, 도복비 70,000원은 별도입니다.',
    imageUrl: 'image/MainImage2.png',
    stock: 99,
    status: '판매중',
    order: 2,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-elementary-monthly-5',
    name: '일반 초등부 월 수련비 주5회',
    price: 150000,
    discountPrice: 150000,
    category: '월 수련비',
    description: '일반 초등부 월 수련비입니다. 주5회 수련 기준이며 입관비 30,000원, 도복비 70,000원은 별도입니다.',
    imageUrl: 'image/MainImage.png',
    stock: 99,
    status: '판매중',
    order: 3,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-elementary-monthly-3',
    name: '일반 초등부 월 수련비 주3회',
    price: 140000,
    discountPrice: 140000,
    category: '월 수련비',
    description: '일반 초등부 월 수련비입니다. 주3회 수련 기준이며 입관비 30,000원, 도복비 70,000원은 별도입니다.',
    imageUrl: 'image/MainImage.png',
    stock: 99,
    status: '판매중',
    order: 4,
    createdAt: new Date().toISOString()
  },
  {
    id: 'default-elementary-monthly-2',
    name: '일반 초등부 월 수련비 주2회',
    price: 130000,
    discountPrice: 130000,
    category: '월 수련비',
    description: '일반 초등부 월 수련비입니다. 주2회 수련 기준이며 입관비 30,000원, 도복비 70,000원은 별도입니다.',
    imageUrl: 'image/MainImage.png',
    stock: 99,
    status: '판매중',
    order: 5,
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_PRODUCT_IDS = new Set(DEFAULT_PRODUCTS.map(product => product.id));
const LEGACY_DEMO_PRODUCT_IDS = new Set(['demo-tea-1', 'demo-bag-1', 'demo-kit-1', 'default-basic-membership']);
const REMOVED_PRODUCT_NAMES = [
  '기초반 회원권',
  '기초반 회원권 등록',
  '3개월 집중반',
  '6개월 정규반'
];

function isRemovedProduct(product) {
  const name = String(product?.name || '').replace(/\s/g, '');
  return REMOVED_PRODUCT_NAMES.some(removedName => name.includes(removedName.replace(/\s/g, '')));
}

function readJson(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function newId(prefix) {
  if (globalThis.crypto?.randomUUID) return `${prefix}-${globalThis.crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeProduct(product) {
  return {
    name: String(product.name || '').trim(),
    price: Number(product.price || 0),
    discountPrice: Number(product.discountPrice || product.price || 0),
    category: String(product.category || '기타').trim(),
    description: String(product.description || '').trim(),
    imageUrl: String(product.imageUrl || '').trim(),
    stock: Number(product.stock || 0),
    status: product.status || '판매중',
    order: Number(product.order || 99)
  };
}

function localProducts() {
  const stored = readJson(PRODUCTS_KEY, []);
  const products = Array.isArray(stored)
    ? stored.filter(product => !LEGACY_DEMO_PRODUCT_IDS.has(product.id) && !DEFAULT_PRODUCT_IDS.has(product.id) && !isRemovedProduct(product))
    : [];
  const merged = [...DEFAULT_PRODUCTS, ...products];
  writeJson(PRODUCTS_KEY, merged);
  return merged;
}

function localOrders() {
  const orders = readJson(ORDERS_KEY, []);
  return Array.isArray(orders) ? orders : [];
}

async function firebaseModules() {
  const db = await getFirebaseDb();
  if (!db) return null;
  const firestore = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
  return { db, firestore };
}

function sortProducts(products) {
  return [...products].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name));
}

function sortOrders(orders) {
  return [...orders].sort((a, b) => {
    const left = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
    const right = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
    return right - left;
  });
}

export function usingFirebase() {
  return isFirebaseConfigured();
}

export function storageModeLabel() {
  return isFirebaseConfigured() ? 'Firestore' : '브라우저 로컬 저장소';
}

export function resetDemoData() {
  writeJson(PRODUCTS_KEY, DEFAULT_PRODUCTS);
  writeJson(ORDERS_KEY, []);
}

export function exportLocalData() {
  return {
    exportedAt: new Date().toISOString(),
    products: localProducts(),
    orders: localOrders()
  };
}

export function importLocalData(data) {
  if (!Array.isArray(data?.products) || !Array.isArray(data?.orders)) {
    throw new Error('백업 파일 형식이 올바르지 않습니다.');
  }
  writeJson(PRODUCTS_KEY, data.products);
  writeJson(ORDERS_KEY, data.orders);
}

export async function getProducts({ includeHidden = false } = {}) {
  try {
    const modules = await firebaseModules();
    if (modules) {
      const { db, firestore } = modules;
      const snap = await firestore.getDocs(firestore.collection(db, 'products'));
      const products = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (products.length === 0) {
        return includeHidden ? sortProducts(localProducts()) : sortProducts(localProducts().filter(item => item.status !== '숨김'));
      }
      return includeHidden ? sortProducts(products) : sortProducts(products.filter(item => item.status !== '숨김'));
    }
  } catch (error) {
    console.warn('Firebase 상품 조회 실패. 로컬 저장소를 사용합니다.', error);
  }
  const products = localProducts();
  return includeHidden ? sortProducts(products) : sortProducts(products.filter(item => item.status !== '숨김'));
}

export async function getProductById(id) {
  const products = await getProducts({ includeHidden: true });
  return products.find(product => product.id === id) || null;
}

export async function saveProduct(product, id = '') {
  const normalized = normalizeProduct(product);
  try {
    const modules = await firebaseModules();
    if (modules) {
      const { db, firestore } = modules;
      if (id) {
        await firestore.updateDoc(firestore.doc(db, 'products', id), normalized);
        return id;
      }
      const created = await firestore.addDoc(firestore.collection(db, 'products'), {
        ...normalized,
        createdAt: firestore.serverTimestamp()
      });
      return created.id;
    }
  } catch (error) {
    console.warn('Firebase 상품 저장 실패. 로컬 저장소를 사용합니다.', error);
  }

  const products = localProducts();
  if (id) {
    const index = products.findIndex(item => item.id === id);
    if (index >= 0) products[index] = { ...products[index], ...normalized };
  } else {
    id = newId('product');
    products.push({ ...normalized, id, createdAt: new Date().toISOString() });
  }
  writeJson(PRODUCTS_KEY, products);
  return id;
}

export async function deleteProductById(id) {
  try {
    const modules = await firebaseModules();
    if (modules) {
      const { db, firestore } = modules;
      await firestore.deleteDoc(firestore.doc(db, 'products', id));
      return;
    }
  } catch (error) {
    console.warn('Firebase 상품 삭제 실패. 로컬 저장소를 사용합니다.', error);
  }
  writeJson(PRODUCTS_KEY, localProducts().filter(item => item.id !== id));
}

export async function getOrders() {
  try {
    const modules = await firebaseModules();
    if (modules) {
      const { db, firestore } = modules;
      const q = firestore.query(firestore.collection(db, 'orders'), firestore.orderBy('createdAt', 'desc'));
      const snap = await firestore.getDocs(q);
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  } catch (error) {
    console.warn('Firebase 주문 조회 실패. 로컬 저장소를 사용합니다.', error);
  }
  return sortOrders(localOrders());
}

export async function createOrder(order) {
  const now = new Date().toISOString();
  const orderData = {
    customerName: String(order.customerName || '').trim(),
    phone: String(order.phone || '').trim(),
    address: String(order.address || '').trim(),
    requestMemo: String(order.requestMemo || '').trim(),
    items: Array.isArray(order.items) ? order.items : [],
    totalPrice: Number(order.totalPrice || 0),
    paymentStatus: order.paymentStatus || '결제전',
    orderStatus: order.orderStatus || '주문접수'
  };

  try {
    const modules = await firebaseModules();
    if (modules) {
      const { db, firestore } = modules;
      const created = await firestore.addDoc(firestore.collection(db, 'orders'), {
        ...orderData,
        createdAt: firestore.serverTimestamp()
      });
      return created.id;
    }
  } catch (error) {
    console.warn('Firebase 주문 저장 실패. 로컬 저장소를 사용합니다.', error);
  }

  const localOrder = { ...orderData, id: newId('order'), createdAt: now };
  const orders = localOrders();
  orders.push(localOrder);
  writeJson(ORDERS_KEY, orders);
  return localOrder.id;
}

export async function updateOrderById(id, patch) {
  try {
    const modules = await firebaseModules();
    if (modules) {
      const { db, firestore } = modules;
      await firestore.updateDoc(firestore.doc(db, 'orders', id), patch);
      return;
    }
  } catch (error) {
    console.warn('Firebase 주문 수정 실패. 로컬 저장소를 사용합니다.', error);
  }

  const orders = localOrders();
  const order = orders.find(item => item.id === id);
  if (order) Object.assign(order, patch);
  writeJson(ORDERS_KEY, orders);
}

export async function updateOrderStatusById(id, orderStatus) {
  return updateOrderById(id, { orderStatus });
}

export async function deleteOrderById(id) {
  try {
    const modules = await firebaseModules();
    if (modules) {
      const { db, firestore } = modules;
      await firestore.deleteDoc(firestore.doc(db, 'orders', id));
      return;
    }
  } catch (error) {
    console.warn('Firebase 주문 삭제 실패. 로컬 저장소를 사용합니다.', error);
  }
  writeJson(ORDERS_KEY, localOrders().filter(item => item.id !== id));
}
