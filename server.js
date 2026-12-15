const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const ORDERS_FILE = path.join(__dirname, 'orders.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const MENU = [
  { id: 'biryani', name: 'Veg biryani', price: 120 },
  { id: 'dosa', name: 'Masala dosa', price: 60 },
  { id: 'tea', name: 'Tea', price: 15 },
];

function readOrders() {
  if (!fs.existsSync(ORDERS_FILE)) return [];
  return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
}

function saveOrders(orders) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

// Send the menu to the input page
app.get('/api/menu', (req, res) => {
  res.json(MENU);
});

// Create a new order and calculate the bill
app.post('/api/orders', (req, res) => {
  const { studentName, items } = req.body;

  if (!studentName || !studentName.trim()) {
    return res.status(400).json({ message: 'Student name is required' });
  }

  const lines = [];
  for (const item of items || []) {
    const menuItem = MENU.find((m) => m.id === item.id);
    const qty = parseInt(item.qty, 10);
    if (menuItem && qty > 0) {
      lines.push({
        name: menuItem.name,
        qty: qty,
        amount: menuItem.price * qty,
      });
    }
  }

  if (lines.length === 0) {
    return res.status(400).json({ message: 'Select at least one item' });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const gst = subtotal * 0.05;
  const total = subtotal + gst;

  const orders = readOrders();
  const orderId = 'ORD-' + (1001 + orders.length);

  orders.push({ orderId, studentName: studentName.trim(), lines, subtotal, gst, total });
  saveOrders(orders);

  res.status(201).json({ orderId });
});

// Get one order (used by the bill page)
app.get('/api/orders/:id', (req, res) => {
  const order = readOrders().find((o) => o.orderId === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// The bill page URL is /bill
app.get('/bill', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'bill.html'));
});

app.listen(PORT, () => console.log(`Canteen app running at http://localhost:${PORT}`));