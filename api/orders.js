const db = require("../lib/db");
const seed = require("../lib/products.json");
module.exports = async (req, res) => {
  try {
    if (req.method === "POST") {
      const b = await db.body(req);
      const products = await db.listProducts().catch(() => seed);
      const byId = Object.fromEntries(products.map(p => [p.id, p]));
      // Server-side pack pricing, same formula as the storefront:
      // packPrice = round(price * packGrams / baseG / 10) * 10
      const items = (b.items||[]).filter(i => byId[i.id] && i.qty > 0)
        .map(i => { const pr = byId[i.id];
          const pack = i.pack ? +i.pack : null;
          const price = (pack && pr.baseG) ? Math.round(+pr.price * pack / +pr.baseG / 10) * 10 : +pr.price;
          return { id:i.id, name:pr.name, pack, price, qty:+i.qty }; });
      if (!items.length) return db.send(res, 400, { error: "Cart is empty" });
      if (!b.customer || !b.customer.name || !b.customer.phone)
        return db.send(res, 400, { error: "Name and phone are required" });
      const subtotal = items.reduce((s,i) => s + i.price*i.qty, 0);
      const pakistan = !b.customer.country || /pakistan/i.test(b.customer.country);
      const delivery = pakistan ? (subtotal >= 5000 ? 0 : 250) : 0;
      const order = { customer:b.customer, items, subtotal, delivery,
        total: subtotal+delivery, payment:b.payment||"COD",
        note: pakistan ? "" : "International order - confirm shipping on WhatsApp" };
      const saved = await db.saveOrder(order);
      return db.send(res, 200, { ok:true, savedToDatabase: !!saved,
        orderId: saved ? saved.id : null, ...order });
    }
    if (!db.isAdmin(req)) return db.send(res, 401, { error: "Admin login required" });
    if (req.method === "GET") return db.send(res, 200, { orders: await db.listOrders(), database: db.dbConfigured() });
    if (req.method === "PATCH") {
      const b = await db.body(req);
      const ok = await db.setOrderStatus(b.id, b.status);
      return db.send(res, ok?200:503, ok?{ok:true}:{error:"Database not connected yet."});
    }
    return db.send(res, 405, { error: "Method not allowed" });
  } catch (e) { return db.send(res, 500, { error: e.message }); }
};
