// Read the order id from the URL: /bill?id=ORD-1001
const params = new URLSearchParams(window.location.search);
const orderId = params.get('id');

function money(amount) {
  return '₹' + amount.toFixed(2);
}

async function loadBill() {
  const response = await fetch('/api/orders/' + orderId);

  if (!response.ok) {
    document.getElementById('billTitle').textContent = 'Order not found';
    return;
  }

  const order = await response.json();

  document.getElementById('billTitle').textContent = 'Bill ' + order.orderId;
  document.getElementById('studentName').textContent = order.studentName;

  const billLines = document.getElementById('billLines');
  order.lines.forEach((line) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span>${line.name} × ${line.qty}</span><span>${money(line.amount)}</span>`;
    billLines.appendChild(row);
  });

  document.getElementById('subtotal').textContent = money(order.subtotal);
  document.getElementById('gst').textContent = money(order.gst);
  document.getElementById('total').textContent = money(order.total);
}

loadBill();