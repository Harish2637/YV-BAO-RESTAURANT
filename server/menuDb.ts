import { promises as fs } from "node:fs";
import path from "node:path";
import { initialFoodItems } from "./menuSeed";

type FoodItem = {
  id: number;
  foodName: string;
  description: string;
  price: number;
  category: string;
  dietaryTag: "Veg" | "Non-Veg";
  imageUrl: string | null;
  imageKey: string | null;
  availability: boolean;
  createdAt: string;
  updatedAt: string;
};

type OwnerAccount = {
  id: number;
  username: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
};

type LocalStore = { nextFoodId: number; nextOwnerId: number; foodItems: FoodItem[]; ownerAccounts: OwnerAccount[] };

const dataDir = path.resolve(process.cwd(), "data");
const dataFile = path.join(dataDir, "yv-restaurant.json");
let writeQueue = Promise.resolve();

function now() { return new Date().toISOString(); }

async function readStore(): Promise<LocalStore> {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    return JSON.parse(await fs.readFile(dataFile, "utf8")) as LocalStore;
  } catch {
    const timestamp = now();
    const foodItems = initialFoodItems.map((item, index) => ({
      id: index + 1,
      foodName: item.foodName,
      description: item.description,
      price: item.price,
      category: item.category,
      dietaryTag: item.dietaryTag,
      imageUrl: item.imageUrl ?? null,
      imageKey: item.imageKey ?? null,
      availability: item.availability ?? true,
      createdAt: timestamp,
      updatedAt: timestamp,
    }));
    const store: LocalStore = { nextFoodId: foodItems.length + 1, nextOwnerId: 1, foodItems, ownerAccounts: [] };
    await writeStore(store);
    return store;
  }
}

async function writeStore(store: LocalStore) {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(dataDir, { recursive: true });
    const tempFile = `${dataFile}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(store, null, 2), "utf8");
    await fs.rename(tempFile, dataFile);
  });
  return writeQueue;
}

export async function ensureFoodMenuSeeded() { await readStore(); }

export async function getOwnerAccount(username: string) {
  const store = await readStore();
  return store.ownerAccounts.find(account => account.username === username) ?? null;
}

export async function createOwnerAccount(username: string, passwordHash: string) {
  const store = await readStore();
  const timestamp = now();
  const account = { id: store.nextOwnerId++, username, passwordHash, createdAt: timestamp, updatedAt: timestamp };
  store.ownerAccounts.push(account);
  await writeStore(store);
  return account;
}

export async function updateOwnerAccount(currentUsername: string, username: string, passwordHash: string) {
  const store = await readStore();
  const account = store.ownerAccounts.find(entry => entry.username === currentUsername);
  if (!account) return null;
  account.username = username;
  account.passwordHash = passwordHash;
  account.updatedAt = now();
  await writeStore(store);
  return account;
}

export async function resetOwnerAccount(username: string, passwordHash: string) {
  const store = await readStore();
  const timestamp = now();
  const account = store.ownerAccounts[0];
  if (account) {
    account.username = username;
    account.passwordHash = passwordHash;
    account.updatedAt = timestamp;
  } else {
    store.ownerAccounts.push({ id: store.nextOwnerId++, username, passwordHash, createdAt: timestamp, updatedAt: timestamp });
  }
  await writeStore(store);
}

export async function listFoodItems(options?: { search?: string; category?: string; availableOnly?: boolean }) {
  const store = await readStore();
  const term = options?.search?.trim().toLowerCase();
  return store.foodItems
    .filter(item => !options?.availableOnly || item.availability)
    .filter(item => !options?.category || options.category === "All" || item.category === options.category)
    .filter(item => !term || item.foodName.toLowerCase().includes(term) || item.description.toLowerCase().includes(term))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.foodName.localeCompare(b.foodName));
}

export async function getFoodItem(id: number) {
  const store = await readStore();
  return store.foodItems.find(item => item.id === id) ?? null;
}

export async function insertFoodItem(input: any) {
  const store = await readStore();
  const timestamp = now();
  const item: FoodItem = { id: store.nextFoodId++, imageUrl: null, imageKey: null, availability: true, ...input, createdAt: timestamp, updatedAt: timestamp };
  store.foodItems.push(item);
  await writeStore(store);
  return item;
}

export async function updateFoodItem(id: number, input: any) {
  const store = await readStore();
  const item = store.foodItems.find(entry => entry.id === id);
  if (!item) return null;
  Object.assign(item, input, { updatedAt: now() });
  await writeStore(store);
  return item;
}

export async function deleteFoodItem(id: number) {
  const store = await readStore();
  store.foodItems = store.foodItems.filter(item => item.id !== id);
  await writeStore(store);
  return { success: true } as const;
}
