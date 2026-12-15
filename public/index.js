const menuList = document.getElementById('menuList');
const form = document.getElementById('orderForm');
const errorBox = document.getElementById('error');

let menu = [];

// 1. Load the menu from the server and show it
async function loadMenu() {
  const response = await fetch('/api/menu');
  menu = await response.json();

  menuList.innerHTML = '';
  menu.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `
      <span>${item.name} ₹${item.price}</span>
      <input type="number" min="0" value="0" id="qty-${item.id}">
    `;
    menuList.appendChild(row);
  });
}

// 2. When the form is submitted, send the order to the server
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.textContent = '';

  const studentName = document.getElementById('studentName').value;

  const items = menu.map((item) => ({
    id: item.id,
    qty: document.getElementById('qty-' + item.id).value,
  }));

  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentName, items }),
  });

  const data = await response.json();

  if (response.ok) {
    // 3. Go to the bill page
    window.location.href = '/bill?id=' + data.orderId;
  } else {
    errorBox.textContent = data.message;
  }
});

loadMenu();