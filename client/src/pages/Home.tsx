import { useMemo, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  ArrowRight,
  Clock3,
  MapPin,
  Minus,
  Menu as MenuIcon,
  Phone,
  Search,
  Plus,
  ShoppingBag,
  Star,
  Utensils,
  X,
} from "lucide-react";

type MenuItem = {
  name: string;
  price: number;
  kind: "Veg" | "Non-Veg";
  image?: string;
};

type MenuPage = {
  eyebrow: string;
  title: string;
  description: string;
  cover?: string;
  items: MenuItem[];
};

const asset = (id: string, ext = "webp") => `/${id}.${ext}`;

const menuPages: MenuPage[] = [
  {
    eyebrow: "01 / Combos",
    title: "Combos",
    cover: "/local-assets/yv-category-combos.webp",
    description: "Ready-made meals for solo cravings, family sharing and little foodies.",
    items: [
      { name: "Buddy Combo", price: 799, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Kiddy Combo", price: 599, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Veggies Combo", price: 549, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Solo Combo", price: 499, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
    ],
  },
  {
    eyebrow: "02 / Bao",
    title: "Bao",
    cover: "/local-assets/yv-category-bao-fries.webp",
    description: "Hand-folded bao with bold fillings, from tandoori to Nashville heat.",
    items: [
      { name: "Tandoori Chicken Bao", price: 180, kind: "Non-Veg", image: "/ai-food/bao.jpg" },
      { name: "Tandoori Mushroom Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Tandoori Paneer Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Peri Peri Chicken Bao", price: 180, kind: "Non-Veg", image: "/ai-food/bao.jpg" },
      { name: "Peri Peri Mushroom Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Peri Peri Paneer Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Cheesy Jalapeno Chicken Bao", price: 180, kind: "Non-Veg", image: "/ai-food/bao.jpg" },
      { name: "Cheesy Jalapeno Mushroom Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Cheesy Jalapeno Paneer Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Nashville Chicken Bao", price: 180, kind: "Non-Veg", image: "/ai-food/bao.jpg" },
      { name: "Nashville Mushroom Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Nashville Paneer Bao", price: 180, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Exotic Chicken Bao", price: 220, kind: "Non-Veg", image: "/ai-food/bao.jpg" },
      { name: "Exotic Mushroom Bao", price: 200, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Exotic Paneer Bao", price: 210, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Day Out Secret Chicken Bao", price: 230, kind: "Non-Veg", image: "/ai-food/bao.jpg" },
      { name: "Day Out Secret Mushroom Bao", price: 200, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Day Out Secret Paneer Bao", price: 210, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Bao Day Special Chicken Popcorn", price: 180, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
    ],
  },
  {
    eyebrow: "03 / Loaded Fries",
    title: "Loaded Fries",
    cover: "/local-assets/yv-category-bao-fries.webp",
    description: "Crispy fries piled with chicken, cheese, spice and comfort.",
    items: [
      { name: "Salted French Fries", price: 100, kind: "Veg", image: "/ai-food/loaded-fries.jpg" },
      { name: "Chicken Loaded Fries", price: 150, kind: "Non-Veg", image: "/ai-food/loaded-fries.jpg" },
      { name: "Chicken Cheese Loaded Fries", price: 180, kind: "Non-Veg", image: "/ai-food/loaded-fries.jpg" },
      { name: "Cheese Loaded Fries", price: 120, kind: "Veg", image: "/ai-food/loaded-fries.jpg" },
      { name: "Mushroom Loaded Fries", price: 140, kind: "Veg", image: "/ai-food/loaded-fries.jpg" },
    ],
  },
  {
    eyebrow: "04 / Burgers",
    title: "Burgers",
    cover: "/local-assets/yv-category-burgers-waffles.webp",
    description: "Big handheld burgers with crunchy, saucy YV-style fillings.",
    items: [
      { name: "Veg Burger", price: 120, kind: "Veg", image: "/ai-food/loaded-fries.jpg" },
      { name: "Fried Chicken Burger", price: 150, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Chicken Cheese Tower Burger", price: 180, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Paneer Cheese Tower Burger", price: 200, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
    ],
  },
  {
    eyebrow: "05 / Sandwiches",
    title: "Sandwiches",
    cover: "/local-assets/yv-category-sandwiches.webp",
    description: "Grilled sandwiches with rich fillings and fresh crunch.",
    items: [
      { name: "Cheese Corn Sandwich", price: 100, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Fried Chicken Sandwich", price: 150, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Paneer Sandwich", price: 160, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Oyster Mushroom Sandwich", price: 140, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Tandoori Veg Sandwich", price: 100, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
    ],
  },
  {
    eyebrow: "06 / Waffles",
    title: "Waffles",
    cover: "/local-assets/yv-category-waffles.webp",
    description: "Golden waffles finished with chocolate and creamy toppings.",
    items: [
      { name: "White Chocolate Waffle", price: 150, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Chocolate Waffle", price: 160, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Dark Chocolate Waffle", price: 180, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
    ],
  },
  {
    eyebrow: "07 / Nuggets & Snacks",
    title: "Nuggets & Snacks",
    cover: "/local-assets/yv-category-nuggets-snacks.webp",
    description: "Golden nuggets, cheese balls and dunkable snack plates.",
    items: [
      { name: "Corn Cheese Balls", price: 100, kind: "Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Chicken Cheese Balls", price: 120, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Corn Nuggets", price: 100, kind: "Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Chicken Nuggets", price: 120, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
    ],
  },
  {
    eyebrow: "08 / Biriyani",
    title: "Biriyani",
    cover: "/local-assets/yv-category-biriyani.webp",
    description: "Slow-seasoned biriyani made for proper cravings.",
    items: [
      { name: "Chicken Biriyani (Quarter)", price: 140, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Chicken Biriyani (Half)", price: 180, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
    ],
  },
  {
    eyebrow: "09 / Fried Rice",
    title: "Fried Rice",
    cover: "/local-assets/yv-category-biriyani.webp",
    description: "Chicken, beef, egg and veg fried rice from the hot wok.",
    items: [
      { name: "Chicken Fried Rice", price: 140, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Beef Fried Rice", price: 120, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Egg Fried Rice", price: 110, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Veg Fried Rice", price: 100, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
    ],
  },
  {
    eyebrow: "10 / Fried Chicken & Starters",
    title: "Fried Chicken & Starters",
    cover: "/local-assets/yv-category-fried-chicken.webp",
    description: "Crispy chicken baskets, wings, popcorn and saucy starters.",
    items: [
      { name: "Chilli Chicken", price: 150, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Chilli Beef", price: 130, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Crispy Fried Chicken (5 pcs)", price: 599, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Spicy Fried Chicken (2 pcs)", price: 199, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Fried Chicken Wings (5 pcs)", price: 210, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "BBQ Chicken Wings", price: 200, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Al-Faham Chicken Wings", price: 260, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
    ],
  },
  {
    eyebrow: "11 / BBQ & Tikka",
    title: "BBQ & Tikka",
    cover: "/local-assets/yv-category-bbq-seafood.webp",
    description: "Tandoori, tikka and BBQ favourites with a fire-kissed finish.",
    items: [
      { name: "Paneer Tikka", price: 160, kind: "Veg", image: "/ai-food/bao.jpg" },
      { name: "Malai Paneer Tikka", price: 180, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Hariyali Paneer Tikka", price: 160, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Tandoori Chicken (Half)", price: 299, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Tandoori Chicken (Full)", price: 599, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Chicken Hariyali Tikka", price: 200, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Chicken Malai Tikka", price: 220, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Fish Tikka", price: 259, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
    ],
  },
  {
    eyebrow: "12 / Seafood",
    title: "Seafood",
    cover: "/local-assets/yv-category-seafood.webp",
    description: "Fish, prawns and squid with bold sauces and char.",
    items: [
      { name: "BBQ Prawns", price: 200, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Chilli Squid (Sauce)", price: 259, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Garlic Squid (Sauce)", price: 349, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Butter Squid (Sauce)", price: 349, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Pepper Squid (Sauce)", price: 349, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
    ],
  },
  {
    eyebrow: "13 / Shawarma",
    title: "Shawarma",
    cover: "/local-assets/yv-category-shawarma.webp",
    description: "Shawarma rolls and plates packed with fresh crunch.",
    items: [
      { name: "Chicken Shawarma Roll", price: 120, kind: "Non-Veg", image: "/ai-food/loaded-fries.jpg" },
      { name: "Paneer Shawarma Roll", price: 140, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "BBQ Chicken Roll", price: 149, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Chicken Plate Shawarma", price: 169, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "Paneer Plate Shawarma", price: 189, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
      { name: "BBQ Plate Chicken", price: 199, kind: "Non-Veg", image: "/ai-food/combo-spread.jpg" },
    ],
  },
  {
    eyebrow: "14 / Al-Faham",
    title: "Al-Faham",
    cover: "/local-assets/yv-category-alfaham.webp",
    description: "Smoky Al-Faham plates, wings and kubboos combinations.",
    items: [
      { name: "Classic Al-Faham Chicken (Half)", price: 280, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Classic Al-Faham Chicken (Full)", price: 480, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Spicy Al-Faham Chicken (Half)", price: 290, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Spicy Al-Faham Chicken (Full)", price: 490, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Peri-Peri Al-Faham Chicken (Half)", price: 310, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Peri-Peri Al-Faham Chicken (Full)", price: 520, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Garlic Al-Faham Chicken (Half)", price: 305, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Garlic Al-Faham Chicken (Full)", price: 510, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Japan Chicken (Half)", price: 299, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Al-Faham Chicken Lollipop", price: 240, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Al-Faham Chicken with Kubboos", price: 320, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Al-Faham Chicken Plate (Salad + Sauce)", price: 380, kind: "Non-Veg", image: "/ai-food/fried-chicken.jpg" },
    ],
  },
  {
    eyebrow: "15 / Falooda",
    title: "Falooda",
    cover: "/local-assets/yv-category-falooda.webp",
    description: "Falooda classics with vermicelli, nuts, ice cream and rose.",
    items: [
      { name: "Faloooda", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Special Falooda With Ice Cream", price: 220, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Dry Fruit Falooda", price: 180, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Dry Fruit Falooda with Ice Cream", price: 199, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
    ],
  },
  {
    eyebrow: "16 / Bubble Shakes",
    title: "Bubble Shakes",
    cover: "/local-assets/yv-category-bubble-shakes.webp",
    description: "Mango, taro, tiramisu, melon and matcha shakes.",
    items: [
      { name: "Mango Bubble Shake", price: 180, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Taro Bubble Shake", price: 180, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Tiramisu Bubble Shake", price: 190, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Green Melon Shake", price: 180, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Matcha Bubble Shake", price: 180, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Dry Fruit Bubble Shake", price: 240, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
    ],
  },
  {
    eyebrow: "17 / Mocktails & Lemonades",
    title: "Mocktails & Lemonades",
    cover: "/local-assets/yv-category-mocktails.webp",
    description: "Fruity mocktails and lemonades for a fresh finish.",
    items: [
      { name: "Blueberry Mocktail", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Pinacolada Mocktail", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Mango Masala Mocktail", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Masala Lemon Mocktail", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Canberry Lemonade", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Coconut Delight Mocktail", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Mint Delight Mocktail", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Watermelon Delight Mocktail", price: 120, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
    ],
  },
  {
    eyebrow: "18 / Sauces & Add-ons",
    title: "Sauces & Add-ons",
    cover: "/local-assets/yv-category-addons.webp",
    description: "Extra dips, cheese, mayo, butter and kubboos.",
    items: [
      { name: "Mint Chutney / Garlic Mayo", price: 30, kind: "Veg", image: "/ai-food/fried-chicken.jpg" },
      { name: "Extra Butter", price: 30, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Extra Cheese", price: 30, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Extra Mayo", price: 20, kind: "Veg", image: "/ai-food/bubble-shake.jpg" },
      { name: "Extra Kubboos", price: 20, kind: "Veg", image: "/ai-food/combo-spread.jpg" },
    ],
  },
];
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwW4zdnkqtJbSQrUK3xGAHkquEnYQfXrgsDUSjNV_fJE-fnaaqqvQYtgPzKk58tnwgi/exec";

const reviews = [
  ["★★★★★", "The loaded fries are generous, saucy and properly hot.", "Mohamed Nazeer S."],
  ["★★★★★", "Paneer baos + a shake = the perfect late-night combo.", "Pavithra Priya"],
  ["★★★★★", "Fast service, big portions and so many fun flavours.", "Hari Karan"],
];

export default function Home() {
  // The useAuth hook provides authentication state.
  // To implement login/logout, call logout(), or start login from an event
  // handler: onClick={() => startLogin()} (imported from "@/const"). Never call
  // startLogin() during render (no href={startLogin()}) — it mints a one-time
  // nonce cookie and must run only at the moment of navigation.
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [filter, setFilter] = useState<"All" | "Veg" | "Non-Veg">("All");
  const [dishSearch, setDishSearch] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [cartItems, setCartItems] = useState<{ name: string; price: number; quantity: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [distance, setDistance] = useState(1.2);
  const [notice, setNotice] = useState("");
  const [orderName, setOrderName] = useState("");
  const [orderPhone, setOrderPhone] = useState("");
  const [orderType, setOrderType] = useState("Pickup");
  const [paymentMethod, setPaymentMethod] = useState<"GPay" | "Cash on Delivery">("GPay");
  const [orderNotes, setOrderNotes] = useState("");
  const [orderStatus, setOrderStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [orderMessage, setOrderMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const menuQuery = trpc.menu.listPublic.useQuery();

  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const deliveryFee = orderType === "Delivery enquiry" ? (distance <= 1.5 ? 30 : distance <= 2 ? 50 : 0) : 0;
  const orderTotal = subtotal + deliveryFee;
  const upiPaymentLink = `upi://pay?pa=gpay-12207640347@okbizaxis&pn=YV%20Restaurant&am=${orderTotal.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`YV Restaurant order - ${cartCount} item${cartCount === 1 ? "" : "s"}`)}`;
  const activeMenuPages = useMemo(() => {
    if (!menuQuery.data) return menuPages;
    const templates = new Map(menuPages.map((section) => [section.title, section]));
    const grouped = new Map<string, typeof menuQuery.data>();
    for (const item of menuQuery.data) {
      const items = grouped.get(item.category) ?? [];
      items.push(item);
      grouped.set(item.category, items);
    }
    return Array.from(grouped.entries()).map(([title, items], index) => {
      const template = templates.get(title);
      return {
        eyebrow: template?.eyebrow ?? `${String(index + 1).padStart(2, "0")} / ${title}`,
        title,
        cover: template?.cover,
        description: template?.description ?? "Freshly prepared YV favourites made to order.",
        items: items.map((item) => ({
          name: item.foodName,
          price: item.price,
          kind: item.dietaryTag,
          image: item.imageUrl ?? template?.cover,
        })),
      };
    });
  }, [menuQuery.data]);
  const visibleItems = useMemo(() => {
    const query = dishSearch.trim().toLocaleLowerCase();
    return activeMenuPages.flatMap((section) => section.items
      .filter((item) => filter === "All" || item.kind === filter)
      .filter((item) => !query || `${item.name} ${section.title}`.toLocaleLowerCase().includes(query)));
  }, [activeMenuPages, filter, dishSearch]);

  const addToCart = (name: string, price: number) => {
    setCartCount((count) => count + 1);
    setCartItems((items) => {
      const existing = items.find((item) => item.name === name);
      if (existing) {
        return items.map((item) => item.name === name ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...items, { name, price, quantity: 1 }];
    });
    setNotice(`${name} added to your bag`);
    window.setTimeout(() => setNotice(""), 2200);
  };

  const deliveryMessage = distance <= 1.5
    ? "Base delivery fee applies"
    : distance <= 2
      ? "₹20 distance surcharge applies"
      : "Delivery unavailable beyond 2 km";

  const decreaseCartItem = (name: string) => {
    setCartCount((count) => Math.max(0, count - 1));
    setCartItems((items) => items.flatMap((item) => {
      if (item.name !== name) return [item];
      return item.quantity > 1 ? [{ ...item, quantity: item.quantity - 1 }] : [];
    }));
  };


  const startSecurePayment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orderName.trim() || !orderPhone.trim() || cartItems.length === 0) {
      setOrderStatus("error");
      setOrderMessage("Add at least one item and enter your name and phone number.");
      return;
    }
    if (orderType === "Delivery enquiry" && distance > 2) {
      setOrderStatus("error");
      setOrderMessage("Delivery is available only within 2 km of YV Restaurant.");
      return;
    }
    const orderPayload = { customerName: orderName.trim(), phone: orderPhone.trim(), orderType, paymentMethod, notes: orderNotes.trim(), distance, subtotal, deliveryFee, total: orderTotal, items: cartItems.map((item) => ({ name: item.name, price: item.price, quantity: item.quantity })) };
    setOrderStatus("sending");
    setOrderMessage(paymentMethod === "Cash on Delivery" ? "Sending cash-on-delivery order…" : "Saving your GPay order…");
    try {
      const action = paymentMethod === "Cash on Delivery" ? "createCashOrder" : "createGpayOrder";
      const response = await fetch(`${APPS_SCRIPT_URL}?action=${action}&payload=${encodeURIComponent(JSON.stringify(orderPayload))}`);
      const result = await response.json();
      if (!result.ok || !result.orderId) {
        const message = result.message === "Unknown order action." ? "The Google Apps Script deployment is outdated. Redeploy the updated code.gs, then try again." : result.message || "The order could not be saved.";
        throw new Error(message);
      }
      setOrderId(result.orderId);
      setOrderStatus("success");
      setOrderMessage(result.message || (paymentMethod === "GPay" ? "Order saved. Continue in GPay to complete payment." : "Cash-on-delivery order placed successfully."));
      setNotice(paymentMethod === "GPay" ? "Order saved — opening GPay" : "Order placed successfully");
      window.setTimeout(() => setNotice(""), 2800);
      if (paymentMethod === "GPay") window.location.href = upiPaymentLink;
    } catch (error) {
      setOrderStatus("error");
      setOrderMessage(error instanceof Error ? error.message : "Unable to save the order.");
    }
  };
  return (
    <main className="yv-site">
      <header className="site-nav">
        <a className="brand" href="#top" aria-label="YV Restaurant home">
          <span className="brand-mark">YV</span>
          <span><strong>Restaurant</strong><small>Once try & feel</small></span>
        </a>
        <button className="mobile-nav-toggle" type="button" aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileNavOpen} aria-controls="main-navigation" onClick={() => setMobileNavOpen((open) => !open)}>
          {mobileNavOpen ? <X size={19} /> : <MenuIcon size={19} />}<span>Menu</span>
        </button>
        <nav id="main-navigation" className={`nav-links${mobileNavOpen ? " is-open" : ""}`} aria-label="Main navigation">
          <a href="#menu" onClick={() => setMobileNavOpen(false)}>Menu</a><a href="#chinese" onClick={() => setMobileNavOpen(false)}>Chinese</a><a href="#combos" onClick={() => setMobileNavOpen(false)}>Combos</a><a href="#order" onClick={() => setMobileNavOpen(false)}>Place Order</a><a href="#story" onClick={() => setMobileNavOpen(false)}>Our story</a><a href="#experience" onClick={() => setMobileNavOpen(false)}>YV Experience</a><a href="#visit" onClick={() => setMobileNavOpen(false)}>Visit us</a>
        </nav>
        <a className="owner-access" href="/admin/login" aria-label="Open owner login">
          <span className="owner-access-wide">Owner login</span><span className="owner-access-short">Owner</span>
        </a>
        <button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Open bag with ${cartCount} items`}>
          <ShoppingBag size={17} /> <span>View cart</span><b>{cartCount}</b>
        </button>
      </header>

      <section className="hero section-pad" id="top">
        <div className="hero-copy">
          <div className="badge-row"><span className="pill"><i className="dot orange" /> PAMMAL • TAMBARAM</span><span className="pill"><i className="dot yellow" /> DINE-IN • 2:00 PM – 2:00 AM</span></div>
          <p className="kicker"><span /> Once try & feel</p>
          <h1>Sizzling<br /><em>Street.</em><br />Warm Bao.</h1>
          <p className="hero-text">Bold Asian-style fast food, golden loaded fries, crunchy fried chicken baskets, handcrafted baos, and creamy bubble shakes crafted for high-energy sharing in Chennai.</p>
          <div className="hero-actions"><a className="primary-cta" href="#menu">Explore Full Menu <ArrowRight size={16} /></a><a className="secondary-cta" href="https://www.google.com/maps/search/?api=1&query=YV%20Restaurant%2C%2085%20Pammal%20Main%20Rd%2C%20Krishna%20Nagar%2C%20Brindavan%20Colony%2C%20Pammal%2C%20Tambaram%2C%20Tamil%20Nadu%20600075"><MapPin size={16} /> Get Directions</a></div>
          <div className="metrics"><div><strong>15+</strong><span>FAST BITES</span></div><div><strong className="peach">₹180</strong><span>STAR DISH</span></div><div><strong className="gold">2 AM</strong><span>LATE CRAVING</span></div></div>
        </div>
        <div className="hero-media"><img src="/ai-food/combo-spread.jpg" alt="YV Restaurant signature combo spread" /><div className="photo-glow" /><span className="signature-chip">★ SIGNATURE ITEM</span><span className="price-chip">₹180</span><div className="media-caption"><small>#1 TOP SELLER</small><p>Gooey molten cheddar, spiced chicken, crunchy scallions</p><a href="tel:9551853513" className="primary-cta small"><Phone size={14} /> Order Now: 95518 53513</a></div></div>
      </section>

      <section className="feature section-pad" id="story"><div className="feature-image"><img src="/ai-food/loaded-fries.jpg" alt="YV Restaurant chicken cheese loaded fries" /></div><div className="feature-copy"><p className="eyebrow">THE PLATE THAT STARTS THE CONVERSATION</p><h2>Chicken Cheese<br />Loaded Fries</h2><p>Golden fries, spiced chicken, molten cheddar and a sriracha scallion finish. Designed for the middle of the table, but no judgement if you keep it all to yourself.</p><div className="ingredient-list"><span>01 <b>Crunchy fries</b></span><span>02 <b>Spiced chicken chunks</b></span><span>03 <b>Molten cheddar & mozzarella</b></span><span>04 <b>Sriracha cream scallions</b></span></div><blockquote>“Super generous portions and great value at ₹180.”<small>— Patham Priya, verified reviewer</small></blockquote></div></section>

      <section className="experience section-pad" id="experience">
        <div className="experience-heading"><p className="eyebrow">STEP INSIDE YV</p><h2>YV <em>EXPERIENCE</em></h2><p>Come for the bao, stay for the atmosphere. See the space where Chennai's late-night cravings come together.</p></div>
        <div className="experience-frame"><img src="/local-assets/yv-experience-enhanced.webp" alt="Inside YV Restaurant with dining tables, food artwork, and illuminated menu boards" /><div className="experience-overlay"><span>YOUR TABLE IS WAITING</span><strong>Good food. Good mood. Once try & feel.</strong></div></div>
      </section>
      <section className="menu-section section-pad" id="menu"><div className="section-heading"><p className="eyebrow">THE YV RESTAURANT MENU</p><h2>Eat. Pick.<br /><em>Repeat.</em></h2><p>Street-food energy, comfort-food flavour, and the dishes Chennai comes back for.</p></div><div id="combos" className="combo-offers"><div className="combo-offer-intro"><span className="deal-burst">HOT DEALS</span><p className="eyebrow">SPECIAL COMBO OFFERS</p><h3>Make it a feast.</h3><p>More to share, more to crave. Pick a ready-made combo for your table.</p></div><article className="combo-card"><div className="combo-card-art"><img src="/local-assets/buddy-combo-premium.webp" alt="Buddy Combo from the YV Restaurant kitchen" /><span>₹799</span></div><div><small>BUDDY COMBO · NON-VEG</small><h3>Buddy Combo</h3><ul className="combo-dishes"><li>1 Day Out Secret Chicken Bao</li><li>2pcs Spicy Fried Chicken</li><li>French Fries</li><li>BBQ Special Chicken Popcorn</li><li>Tiramisu Bubble Shake</li></ul><button className="add-button" onClick={() => addToCart("Buddy Combo", 799)}>Add combo <Plus size={14} /></button></div></article><article className="combo-card"><div className="combo-card-art"><img src="/local-assets/veggies-combo-distinct.webp" alt="Veggies Combo from the YV Restaurant kitchen" /><span>₹549</span></div><div><small>VEGGIES COMBO · VEG</small><h3>Veggies Combo</h3><ul className="combo-dishes"><li>Oyster Mushroom Bao</li><li>French Fries</li><li>Oyster Mushroom Salad</li><li>Mango Bubble Shake</li></ul><button className="add-button" onClick={() => addToCart("Veggies Combo", 549)}>Add combo <Plus size={14} /></button></div></article><article className="combo-card"><div className="combo-card-art"><img src="/local-assets/solo-combo-premium.webp" alt="Solo Combo from the YV Restaurant kitchen" /><span>₹499</span></div><div><small>SOLO COMBO · NON-VEG</small><h3>Solo Combo</h3><ul className="combo-dishes"><li>Tandoori Chicken Bao</li><li>Chicken Loaded Fries</li><li>Green Melon Bubble Shake</li></ul><button className="add-button" onClick={() => addToCart("Solo Combo", 499)}>Add combo <Plus size={14} /></button></div></article></div><label className="dish-search" htmlFor="dish-search-input"><Search size={18} aria-hidden="true" /><input id="dish-search-input" type="search" value={dishSearch} onChange={(event) => setDishSearch(event.target.value)} placeholder="Search dishes, e.g. chicken bao" autoComplete="off" /><span className="sr-only">Search the menu by dish or category</span>{dishSearch && <button type="button" onClick={() => setDishSearch("")} aria-label="Clear dish search"><X size={16} /></button>}</label><div className="filter-tabs" role="tablist" aria-label="Dietary filters"><button className={filter === "All" ? "active" : ""} onClick={() => setFilter("All")}>All flavours</button><button className={filter === "Veg" ? "active veg" : "veg"} onClick={() => setFilter("Veg")}>● Veg first</button><button className={filter === "Non-Veg" ? "active nonveg" : "nonveg"} onClick={() => setFilter("Non-Veg")}>● Non-Veg</button></div><div id="chinese" className="menu-view-note"><span>ALL YV FAVOURITES</span><strong>Pick a craving and make it yours.</strong></div><div className="menu-groups">{activeMenuPages.map((section) => { const query = dishSearch.trim().toLocaleLowerCase(); const items = section.items.filter((item) => (filter === "All" || item.kind === filter) && (!query || `${item.name} ${section.title}`.toLocaleLowerCase().includes(query))); if (!items.length) return null; const cover = section.cover || items[0].image; return <section className="menu-group" key={section.eyebrow}><div className="menu-group-cover" style={cover ? { backgroundImage: `linear-gradient(180deg, rgba(10,10,14,.08), rgba(10,10,14,.96)), url(${cover})` } : undefined}><div><span>YV KITCHEN CATEGORY</span><h3>{section.title}</h3><p>{section.description}</p></div><b>{items.length} items</b></div><div className="menu-group-items">{items.map((item) => <article className="menu-row" key={item.name}><div className="menu-row-copy"><div className="menu-row-title"><span className={item.kind === "Veg" ? "diet-badge veg" : "diet-badge nonveg"}>{item.kind === "Veg" ? "V" : "NV"}</span><h4>{item.name}</h4></div><p>{item.kind === "Veg" ? "Fresh, flavour-forward and made to order." : "Crispy, saucy and built for a proper craving."}</p></div><strong>₹{item.price}</strong><button className="add-button" onClick={() => addToCart(item.name, item.price)}>+ ADD</button></article>)}</div></section>; })}</div>{visibleItems.length === 0 && <div className="empty-state">{dishSearch.trim() ? `No dishes found for “${dishSearch.trim()}”. Try another search.` : "No items match this filter. Try the other side of the menu."}</div>}<div className="page-copy"><div><span>FRESH FROM THE KITCHEN</span><h3>Big flavours, no boring bites.</h3><p>Pick your favourites, add them to your cart, and call us to confirm pickup or dine-in.</p></div><div className="page-actions"><a href="tel:9551853513" className="secondary-cta">Call to order <Phone size={15} /></a></div></div></section>

      <section className="order-strip section-pad"><div><ShoppingBag size={20} /><span><strong>Ordering for pickup or dine-in?</strong><small>Call us directly and we’ll get it moving.</small></span></div><a className="primary-cta" href="tel:9551853513">Call 95518 53513 <ArrowRight size={16} /></a></section>
      <section className="story-grid section-pad"><div><p className="eyebrow">STREET-FOOD ENERGY.<br />BIG COMFORT.</p><h2>Made for the<br /><em>late-night table.</em></h2><p>From Krishna Nagar to your cravings, YV Restaurant is where steaming bao, loaded fries and bubble shakes meet a little bit of chaos. Come hungry.</p><a className="secondary-cta" href="#visit">Find your way here <ArrowRight size={15} /></a></div><div className="collage"><img src="/ai-food/combo-spread.jpg" alt="YV Restaurant food spread" /><img src="/ai-food/fried-chicken.jpg" alt="YV Restaurant fried chicken" /><img src="/ai-food/bubble-shake.jpg" alt="YV Restaurant bubble shake" /></div></section>
      <section className="reviews section-pad"><div className="section-heading left"><p className="eyebrow">4.1 STARS. REAL DINERS.</p><h2>Good food gets<br /><em>talked about.</em></h2></div><div className="review-grid">{reviews.map(([stars, text, name]) => <article key={name}><span className="stars">{stars}</span><p>“{text}”</p><small>{name}</small></article>)}</div></section>
      <section className="visit section-pad" id="visit"><div className="visit-copy"><p className="eyebrow">LOCATION & HOURS</p><h2>Pull up.<br /><em>Stay awhile.</em></h2><div className="info-row"><Clock3 size={18} /><span><b>DINE-IN • 2:00 PM – 2:00 AM</b><small>Open daily for your late cravings</small></span></div><div className="info-row"><MapPin size={18} /><span><b>85, Pammal Main Rd, Krishna Nagar</b><small>Brindavan Colony, Pammal, Tambaram, Tamil Nadu 600075</small></span></div><div className="info-row"><Phone size={18} /><span><b>9551853513 / 8667644674</b><small>Available for online orders</small></span></div><a className="primary-cta" href="https://www.google.com/maps/search/?api=1&query=YV%20Restaurant%2C%2085%20Pammal%20Main%20Rd%2C%20Krishna%20Nagar%2C%20Brindavan%20Colony%2C%20Pammal%2C%20Tambaram%2C%20Tamil%20Nadu%20600075">Open in maps <ArrowRight size={16} /></a></div><div className="map-card"><iframe title="YV Restaurant location map" loading="eager" referrerPolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?width=600&height=450&hl=en&q=YV%20Restaurant%2C%2085%20Pammal%20Main%20Rd%2C%20Krishna%20Nagar%2C%20Brindavan%20Colony%2C%20Pammal%2C%20Tambaram%2C%20Tamil%20Nadu%20600075&t=&z=16&ie=UTF8&iwloc=B&output=embed" /></div></section>
      <section className="pickup section-pad"><div><p className="eyebrow">PLANNING A PARTY BOX OR QUICK PICKUP?</p><h2>Tell us what<br /><em>you’re craving.</em></h2></div>{orderType === "Delivery enquiry" ? <div className="delivery-check"><label htmlFor="distance">Check delivery distance</label><input id="distance" type="range" min="0.5" max="3" step="0.1" value={distance} onChange={(event) => setDistance(Number(event.target.value))} /><div><span>{distance.toFixed(1)} km from YV Restaurant</span><b className={distance > 2 ? "danger" : "success"}>{deliveryMessage}</b></div><a className="primary-cta" href="#order">Continue to delivery order <ArrowRight size={16} /></a></div> : <div className="delivery-check delivery-hidden-message"><p className="eyebrow">PICKUP & DINE-IN</p><strong>No delivery distance needed.</strong><span>Choose Delivery enquiry in the order form to calculate the delivery fee.</span><a className="primary-cta" href="#order">Continue to order <ArrowRight size={16} /></a></div>}</section>
      <section className="order-section section-pad" id="order"><div className="order-intro"><p className="eyebrow">QUICK & EASY ORDERING</p><h2>Place your<br /><em>order.</em></h2><p>Pay with GPay or choose Cash on Delivery. GPay opens directly in your UPI app with the cart amount. Delivery charges are calculated from the selected distance.</p></div><form className="order-form" onSubmit={startSecurePayment}><div className="order-form-head"><span>Your details</span><strong>{cartItems.length ? `₹${orderTotal}` : "Cart is empty"}</strong></div><label>Name<input required value={orderName} onChange={(event) => setOrderName(event.target.value)} placeholder="Your name" /></label><label>Phone number<input required type="tel" value={orderPhone} onChange={(event) => setOrderPhone(event.target.value)} placeholder="10-digit phone number" /></label><label>Order type<select value={orderType} onChange={(event) => setOrderType(event.target.value)}><option>Pickup</option><option>Dine-in</option><option>Delivery enquiry</option></select></label><label>Payment method<select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as "GPay" | "Cash on Delivery")}><option>GPay</option><option>Cash on Delivery</option></select></label><label>Notes <span>(optional)</span><textarea value={orderNotes} onChange={(event) => setOrderNotes(event.target.value)} placeholder="Less spicy, extra sauce, preferred time…" rows={3} /></label><div className="order-summary"><span>Order summary · adjust quantity</span>{cartItems.length ? cartItems.map((item) => <div className="order-summary-item" key={`${item.name}-order`}><div><b>{item.name} <span className="quantity-mark">×{item.quantity}</span></b><small>₹{item.price} each · ₹{item.price * item.quantity}</small></div><div className="cart-item-actions"><button type="button" onClick={() => decreaseCartItem(item.name)} aria-label={`Decrease ${item.name} quantity; removes item at zero`}>−</button><span>{item.quantity}</span><button type="button" onClick={() => addToCart(item.name, item.price)} aria-label={`Add one more ${item.name}`}>+</button></div></div>) : <p>Add items from the menu first.</p>}</div>{cartItems.length > 0 && <div className="order-fees"><span>Subtotal <b>₹{subtotal}</b></span><span>Delivery fee <b>{orderType === "Delivery enquiry" ? `₹${deliveryFee}` : "—"}</b></span><strong>Total <b>₹{orderTotal}</b></strong></div>}<button className="primary-cta full" type="submit" disabled={orderStatus === "sending" || cartItems.length === 0}>{orderStatus === "sending" ? "Processing…" : paymentMethod === "Cash on Delivery" ? "Place COD order" : "Open GPay & place order"} <ArrowRight size={16} /></button>{orderStatus !== "idle" && <div className={`order-feedback ${orderStatus}`} role="status"><strong>{orderStatus === "success" ? "Order placed successfully" : orderStatus === "sending" ? "Sending order" : "Order not sent"}</strong><span>{orderMessage}</span>{orderId && <small>Reference: {orderId}</small>}</div>}</form></section>
      <footer><span className="brand-mark">YV</span><p>YV Restaurant · Pammal, Chennai<br /><small>Once try & feel</small></p><a href="tel:9551853513">Call us <ArrowRight size={14} /></a></footer>

      {notice && <div className="toast"><ShoppingBag size={16} /> {notice}</div>}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()}><button className="drawer-close" onClick={() => setCartOpen(false)} aria-label="Close bag"><X /></button><p className="eyebrow">YOUR BAG</p><h2>{cartCount ? `${cartCount} item${cartCount > 1 ? "s" : ""}` : "Your bag is waiting"}</h2><p>{cartCount ? "Nice picks. Call us to confirm your order and pickup time." : "Add something delicious from the menu to get started."}</p>{cartCount > 0 && <><div className="cart-total"><span>Items total</span><strong><Utensils size={15} /> ₹{cartItems.reduce((total, item) => total + item.price * item.quantity, 0)}</strong></div><div className="cart-items">{cartItems.map((item) => <div className="cart-item" key={item.name}><span className="cart-item-dot" /><div className="cart-item-copy"><b>{item.name} <span className="quantity-mark">×{item.quantity}</span></b><small>₹{item.price} each · ₹{item.price * item.quantity} subtotal</small></div><div className="cart-item-actions"><button type="button" onClick={() => decreaseCartItem(item.name)} aria-label={`Decrease ${item.name} quantity; removes item at zero`}>−</button><span>{item.quantity}</span><button type="button" onClick={() => addToCart(item.name, item.price)} aria-label={`Add one more ${item.name}`}>+</button></div></div>)}</div></>}<button className="secondary-cta full" onClick={() => setShowQr(!showQr)}>{showQr ? "Hide GPay QR" : "Scan & Pay with GPay"} <ArrowRight size={15} /></button>{showQr && <div className="qr-panel"><img src="/yv-gpay-qr.jpg" alt="GPay scan and pay QR code" /><p>Pay directly from your phone</p>{cartCount > 0 ? <a className="primary-cta full gpay-launch" href={upiPaymentLink}>Open GPay / UPI app <ArrowRight size={15} /></a> : <small>Add items to your bag to create a payment link.</small>}<small>On Android, this opens GPay or your installed UPI app with the cart amount. Use the QR as a fallback or GPay opens directly for payment; use the QR as a fallback.</small><small>UPI ID: gpay-12207640347@okbizaxis</small></div>}<a className="primary-cta full" href="tel:9551853513">Call to confirm <Phone size={15} /></a><button className="secondary-cta full" onClick={() => setCartOpen(false)}>Keep browsing <ArrowRight size={15} /></button></aside></div>}
    </main>
  );
}
