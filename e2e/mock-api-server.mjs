import { createHmac } from "node:crypto";
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_API_PORT || 4314);
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || "e2e-test-jwt-secret";

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

function signJwt(payload) {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64url(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  );
  const sig = createHmac("sha256", JWT_SECRET)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${sig}`;
}

function decodeJwtPayload(token) {
  if (!token) return null;
  const raw = token.startsWith("Bearer ") ? token.slice(7) : token;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

const CATEGORIES = [
  { _id: "cat-cinema", name: "Cinema" },
  { _id: "cat-range", name: "Long Range" },
  { _id: "cat-mini", name: "Toy & Mini" },
];

const BRANDS = [
  {
    _id: "brand-dji",
    name: "SkyForge",
    logo: "/assets/banner-img.svg",
    description:
      "Precision cinema and aerial photography aircraft built for creators.",
  },
  {
    _id: "brand-autel",
    name: "AeroPulse",
    logo: "/assets/banner-img.svg",
    description:
      "Long-endurance mapping and compact flight platforms for field crews.",
  },
];

const REVIEWS = [
  {
    _id: "rev-1",
    user: { _id: "user-1", name: "Maya Lin" },
    order: "ord-1",
    drone: "drone-1",
    comment: "Rock-solid hover even in coastal wind and crisp 4K footage.",
    rating: 5,
    createdAt: "2026-10-12T10:00:00.000Z",
    updatedAt: "2026-10-12T10:00:00.000Z",
  },
  {
    _id: "rev-2",
    user: { _id: "user-2", name: "Devon Park" },
    order: "ord-2",
    drone: "drone-2",
    comment: "Battery life easily beat my old rig on a full survey run.",
    rating: 5,
    createdAt: "2026-10-18T14:30:00.000Z",
    updatedAt: "2026-10-18T14:30:00.000Z",
  },
  {
    _id: "rev-3",
    user: { _id: "user-3", name: "Tariq Hassan" },
    order: "ord-3",
    drone: "drone-3",
    comment: "Super approachable for a first-time pilot and folds right up.",
    rating: 4,
    createdAt: "2026-10-22T09:15:00.000Z",
    updatedAt: "2026-10-22T09:15:00.000Z",
  },
  {
    _id: "rev-4",
    user: { _id: "user-4", name: "Elena Novak" },
    order: "ord-4",
    drone: "drone-1",
    comment: "Gimbal stabilization stayed buttery smooth through tight turns.",
    rating: 5,
    createdAt: "2026-11-01T16:45:00.000Z",
    updatedAt: "2026-11-01T16:45:00.000Z",
  },
  {
    _id: "rev-5",
    user: { _id: "user-5", name: "Samira Patel" },
    order: "ord-5",
    drone: "drone-4",
    comment: "Fast delivery and zero setup friction straight out of the case.",
    rating: 4,
    createdAt: "2026-11-10T11:20:00.000Z",
    updatedAt: "2026-11-10T11:20:00.000Z",
  },
  {
    _id: "rev-6",
    user: { _id: "user-6", name: "Lucas Meyer" },
    order: "ord-6",
    drone: "drone-1",
    comment: "Obstacle avoidance saved a shot through dense pine trees.",
    rating: 5,
    createdAt: "2026-11-14T08:05:00.000Z",
    updatedAt: "2026-11-14T08:05:00.000Z",
  },
  {
    _id: "rev-7",
    user: { _id: "user-7", name: "Nadia Okafor" },
    order: "ord-7",
    drone: "drone-2",
    comment: "Telemetry link stayed rock solid past two kilometers.",
    rating: 5,
    createdAt: "2026-11-18T19:40:00.000Z",
    updatedAt: "2026-11-18T19:40:00.000Z",
  },
  {
    _id: "rev-8",
    user: { _id: "user-8", name: "Owen Brooks" },
    order: "ord-8",
    drone: "drone-3",
    comment: "Best travel drone in my pack — weighs almost nothing.",
    rating: 4,
    createdAt: "2026-11-22T12:10:00.000Z",
    updatedAt: "2026-11-22T12:10:00.000Z",
  },
];

const DRONES = [
  {
    _id: "drone-1",
    img: "/assets/hero-drone.jpg",
    name: "SkyForge Cine Pro X1",
    description:
      "Flagship 8K cinema drone with triple-lens array and obstacle sensing.",
    price: 3499,
    category: CATEGORIES[0],
    brand: BRANDS[0],
    quantity: 14,
    reviews: [REVIEWS[0], REVIEWS[3]],
    createdAt: "2026-09-01T00:00:00.000Z",
    updatedAt: "2026-09-01T00:00:00.000Z",
  },
  {
    _id: "drone-2",
    img: "/assets/feature-img.jpg",
    name: "AeroPulse Horizon LR",
    description:
      "Extended-range GPS explorer with 48-minute flight time and thermal option.",
    price: 2199,
    category: CATEGORIES[1],
    brand: BRANDS[1],
    quantity: 8,
    reviews: [REVIEWS[1]],
    createdAt: "2026-09-10T00:00:00.000Z",
    updatedAt: "2026-09-10T00:00:00.000Z",
  },
  {
    _id: "drone-3",
    img: "/assets/hero-drone.jpg",
    name: "SkyForge Mini Pocket",
    description:
      "Sub-250g foldable starter drone with smart return-to-home and 4K video.",
    price: 799,
    category: CATEGORIES[2],
    brand: BRANDS[0],
    quantity: 25,
    reviews: [REVIEWS[2]],
    createdAt: "2026-09-20T00:00:00.000Z",
    updatedAt: "2026-09-20T00:00:00.000Z",
  },
  {
    _id: "drone-4",
    img: "/assets/feature-img.jpg",
    name: "AeroPulse Apex Cinema",
    description:
      "Heavy-lift studio hexacopter engineered for commercial film sets.",
    price: 6200,
    category: CATEGORIES[0],
    brand: BRANDS[1],
    quantity: 4,
    reviews: [REVIEWS[4]],
    createdAt: "2026-10-01T00:00:00.000Z",
    updatedAt: "2026-10-01T00:00:00.000Z",
  },
];

const USERS = {
  "user-pilot-1": {
    _id: "user-pilot-1",
    name: "Alex Rivera",
    email: "pilot@example.com",
    phone: "555-0142",
    address: "100 Hangar Way, Austin, TX",
    role: "user",
    status: "active",
    createdAt: "2025-06-15T00:00:00.000Z",
    updatedAt: "2026-10-01T00:00:00.000Z",
  },
  "user-admin-1": {
    _id: "user-admin-1",
    name: "Morgan Vance",
    email: "admin@example.com",
    phone: "555-0199",
    address: "1 Control Tower, Seattle, WA",
    role: "admin",
    status: "active",
    createdAt: "2024-03-01T00:00:00.000Z",
    updatedAt: "2026-10-01T00:00:00.000Z",
  },
};

const ORDERS = [
  {
    _id: "671a00000000000000000101",
    user: USERS["user-pilot-1"],
    payment: "pay-1",
    shippingInformation: "ship-1",
    drones: [{ id: DRONES[0], quantity: 1 }],
    reviews: [],
    status: "COMPLETED",
    totalPrice: 3499,
    createdAt: "2026-10-05T12:00:00.000Z",
    updatedAt: "2026-10-07T12:00:00.000Z",
  },
  {
    _id: "671a00000000000000000102",
    user: USERS["user-pilot-1"],
    payment: "pay-2",
    shippingInformation: "ship-1",
    drones: [{ id: DRONES[2], quantity: 2 }],
    reviews: [],
    status: "PROCESSING",
    totalPrice: 1598,
    createdAt: "2026-11-12T15:00:00.000Z",
    updatedAt: "2026-11-12T16:00:00.000Z",
  },
];

const ADMIN_ANALYTICS = {
  totalUsers: 420,
  totalOrders: 128,
  totalRevenue: 186400,
  orderStatusDistribution: {
    COMPLETED: 74,
    DELIVERING: 22,
    PROCESSING: 18,
    PENDING: 10,
    FAILED: 4,
  },
  topDrones: [
    { droneId: "drone-1", name: "SkyForge Cine Pro X1", salesCount: 48 },
    { droneId: "drone-2", name: "AeroPulse Horizon LR", salesCount: 34 },
    { droneId: "drone-3", name: "SkyForge Mini Pocket", salesCount: 29 },
    { droneId: "drone-4", name: "AeroPulse Apex Cinema", salesCount: 17 },
  ],
  userGrowth: [
    { date: "2026-08", count: 80 },
    { date: "2026-09", count: 105 },
    { date: "2026-10", count: 118 },
    { date: "2026-11", count: 117 },
  ],
  revenueOverTime: [
    { date: "2026-06", amount: 24500 },
    { date: "2026-07", amount: 29800 },
    { date: "2026-08", amount: 31200 },
    { date: "2026-09", amount: 33900 },
    { date: "2026-10", amount: 31400 },
    { date: "2026-11", amount: 35600 },
  ],
};

let storeSettings = {
  maintenanceMode: false,
  guestCheckout: true,
  lowStockAlerts: true,
  newOrderNotifications: true,
};

const shippingAddresses = [
  {
    _id: "ship-1",
    street: "100 Hangar Way",
    apt: "Suite 4B",
    city: "Austin",
    state: "TX",
    zipCode: "78701",
    country: "United States",
    paymentMethod: "CARD",
  },
];

function sendJson(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8");
      if (!text) return resolve({});
      try {
        resolve(JSON.parse(text));
      } catch {
        resolve({});
      }
    });
  });
}

function getAuthPayload(req) {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    return decodeJwtPayload(authHeader);
  }
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)accessToken=([^;]+)/);
  return match ? decodeJwtPayload(match[1]) : null;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;
  const method = req.method || "GET";

  if (pathname === "/api/v1/health") {
    return sendJson(res, 200, { success: true, status: "ok" });
  }

  if (method === "GET" && pathname === "/api/v1/drones") {
    let list = [...DRONES];
    const catParam = url.searchParams.get("category");
    if (catParam) {
      const ids = catParam.split(",");
      list = list.filter((d) => ids.includes(d.category._id));
    }
    const brandParam = url.searchParams.get("brand");
    if (brandParam) {
      const ids = brandParam.split(",");
      list = list.filter((d) => ids.includes(d.brand._id));
    }
    const searchTerm = url.searchParams.get("searchTerm")?.toLowerCase();
    if (searchTerm) {
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(searchTerm) ||
          d.description.toLowerCase().includes(searchTerm) ||
          d.brand.name.toLowerCase().includes(searchTerm) ||
          d.category.name.toLowerCase().includes(searchTerm),
      );
    }
    const minPrice = Number(url.searchParams.get("minPrice") || 0);
    if (minPrice > 0) list = list.filter((d) => d.price >= minPrice);
    const maxPrice = Number(url.searchParams.get("maxPrice") || 0);
    if (maxPrice > 0) list = list.filter((d) => d.price <= maxPrice);

    const sort = url.searchParams.get("sort") || "-quantity";
    if (sort === "price") list.sort((a, b) => a.price - b.price);
    else if (sort === "-price") list.sort((a, b) => b.price - a.price);
    else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => b.quantity - a.quantity);

    const page = Number(url.searchParams.get("page") || 1);
    const limit = Number(url.searchParams.get("limit") || 10);
    const total = list.length;
    const totalPage = Math.max(1, Math.ceil(total / limit));
    const paged = list.slice((page - 1) * limit, page * limit);

    return sendJson(res, 200, {
      success: true,
      message: "Drones retrieved",
      data: paged,
      meta: { total, page, limit, total_page: totalPage },
    });
  }

  if (method === "GET" && pathname.startsWith("/api/v1/drones/")) {
    const id = pathname.slice("/api/v1/drones/".length);
    const drone = DRONES.find((d) => d._id === id);
    if (!drone) {
      return sendJson(res, 404, { success: false, message: "Drone not found" });
    }
    return sendJson(res, 200, {
      success: true,
      message: "Drone retrieved",
      data: drone,
    });
  }

  if (method === "GET" && pathname === "/api/v1/brands") {
    return sendJson(res, 200, {
      success: true,
      message: "Brands retrieved",
      data: BRANDS,
      meta: { total: BRANDS.length, page: 1, limit: 10 },
    });
  }

  if (method === "GET" && pathname === "/api/v1/categories") {
    return sendJson(res, 200, {
      success: true,
      message: "Categories retrieved",
      data: CATEGORIES,
      meta: { total: CATEGORIES.length, page: 1, limit: 10 },
    });
  }

  if (method === "GET" && pathname === "/api/v1/reviews") {
    return sendJson(res, 200, {
      success: true,
      message: "Reviews retrieved",
      data: REVIEWS,
    });
  }

  if (method === "POST" && pathname === "/api/v1/auth/login") {
    const body = await readBody(req);
    const isAdmin = body.email === "admin@example.com";
    const user = isAdmin ? USERS["user-admin-1"] : USERS["user-pilot-1"];
    if (body.password === "wrongpassword") {
      return sendJson(res, 401, {
        success: false,
        message: "Invalid email or password",
      });
    }
    const token = signJwt({ id: user._id, role: user.role });
    // The customer gets the attributes that drone-rush-server sends (setCookie.ts).
    // The admin gets Max-Age and another SameSite, to cover how the app reads them.
    const [accessAttributes, refreshAttributes] = isAdmin
      ? [
          "Path=/; Max-Age=3600; SameSite=lax",
          "Path=/; Max-Age=86400; SameSite=lax",
        ]
      : [
          "Path=/; HttpOnly; Secure; SameSite=None",
          "Path=/; HttpOnly; Secure; SameSite=None",
        ];
    return sendJson(
      res,
      200,
      { success: true, message: "Login successful", data: { user } },
      {
        "Set-Cookie": [
          `accessToken=${token}; ${accessAttributes}`,
          `refreshToken=${token}; ${refreshAttributes}`,
        ],
      },
    );
  }

  if (method === "POST" && pathname === "/api/v1/auth/register") {
    const user = USERS["user-pilot-1"];
    const token = signJwt({ id: user._id, role: user.role });
    return sendJson(
      res,
      201,
      { success: true, message: "Registered", data: { user } },
      {
        "Set-Cookie": [
          `accessToken=${token}; Path=/; Max-Age=3600; SameSite=lax`,
        ],
      },
    );
  }

  if (method === "POST" && pathname === "/api/v1/auth/forgot-password") {
    return sendJson(res, 200, {
      success: true,
      message: "Reset link sent",
    });
  }

  if (method === "PATCH" && pathname === "/api/v1/auth/reset-password") {
    return sendJson(res, 200, {
      success: true,
      message: "Password updated",
    });
  }

  if (method === "POST" && pathname === "/api/v1/contact") {
    return sendJson(res, 200, {
      success: true,
      message: "Message received",
    });
  }

  if (pathname === "/api/v1/users/me") {
    const auth = getAuthPayload(req);
    const user =
      (auth?.id && USERS[auth.id]) ||
      (auth?.role === "admin" ? USERS["user-admin-1"] : USERS["user-pilot-1"]);
    if (method === "PATCH") {
      const body = await readBody(req);
      return sendJson(res, 200, {
        success: true,
        message: "Profile updated",
        data: { ...user, ...body },
      });
    }
    return sendJson(res, 200, {
      success: true,
      message: "Profile retrieved",
      data: user,
    });
  }

  if (method === "GET" && pathname === "/api/v1/cart") {
    return sendJson(res, 200, {
      success: true,
      message: "Cart retrieved",
      data: [
        {
          _id: "cart-item-1",
          drone: DRONES[0],
          quantity: 1,
          createdAt: "2026-11-01T00:00:00.000Z",
          updatedAt: "2026-11-01T00:00:00.000Z",
        },
      ],
    });
  }

  if (method === "GET" && pathname === "/api/v1/wishlist") {
    return sendJson(res, 200, {
      success: true,
      message: "Wishlist retrieved",
      data: [
        {
          _id: "wish-item-1",
          user: "user-pilot-1",
          drone: DRONES[1],
          createdAt: "2026-11-01T00:00:00.000Z",
          updatedAt: "2026-11-01T00:00:00.000Z",
        },
      ],
    });
  }

  if (method === "GET" && pathname === "/api/v1/orders/user") {
    return sendJson(res, 200, {
      success: true,
      message: "Orders retrieved",
      data: ORDERS,
    });
  }

  if (method === "GET" && pathname === "/api/v1/orders") {
    return sendJson(res, 200, {
      success: true,
      message: "Orders retrieved",
      data: ORDERS,
      meta: { total: ORDERS.length, page: 1, limit: 10, total_page: 1 },
    });
  }

  if (method === "GET" && pathname === "/api/v1/shipping-information/user") {
    return sendJson(res, 200, {
      success: true,
      message: "Shipping info retrieved",
      data: shippingAddresses,
    });
  }

  if (method === "GET" && pathname === "/api/v1/analytics/admin") {
    return sendJson(res, 200, {
      success: true,
      message: "Analytics retrieved",
      data: ADMIN_ANALYTICS,
    });
  }

  if (method === "GET" && pathname === "/api/v1/admin/users") {
    const roleFilter = url.searchParams.get("role");
    let rows = [
      { ...USERS["user-pilot-1"], ordersCount: 2, totalSpent: 5097 },
      { ...USERS["user-admin-1"], ordersCount: 0, totalSpent: 0 },
    ];
    if (roleFilter) {
      rows = rows.filter((u) => u.role === roleFilter);
    }
    return sendJson(res, 200, {
      success: true,
      message: "Users retrieved",
      data: rows,
      meta: { page: 1, limit: 10, total: rows.length, total_page: 1 },
    });
  }

  if (pathname === "/api/v1/admin/settings") {
    if (method === "PATCH") {
      const body = await readBody(req);
      storeSettings = { ...storeSettings, ...body };
      return sendJson(res, 200, {
        success: true,
        message: "Store settings saved",
        data: storeSettings,
      });
    }
    return sendJson(res, 200, {
      success: true,
      message: "Settings retrieved",
      data: storeSettings,
    });
  }

  if (method === "GET" && pathname === "/api/v1/users/invites") {
    return sendJson(res, 200, {
      success: true,
      message: "Invites retrieved",
      data: [
        {
          _id: "inv-1",
          email: "ops@dronerush.com",
          status: "pending",
          createdAt: "2026-12-01T00:00:00.000Z",
          expiresAt: "2027-01-01T00:00:00.000Z",
        },
      ],
    });
  }

  return sendJson(res, 404, {
    success: false,
    message: `Mock API route not handled: ${method} ${pathname}`,
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Mock API listening on http://127.0.0.1:${PORT}/api/v1`);
});
