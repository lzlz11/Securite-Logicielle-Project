// Initial data. Loaded on every start so the shop is always in a clean state.
const crypto = require('crypto');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

module.exports = {
  users: [
    // [username, email, password, role, balance]
    ['admin', 'admin@campusmart.local', crypto.randomBytes(12).toString('hex'), 'admin', 9999],
    ['alice', 'alice@campusmart.local', 'alice2026!', 'customer', 120],
    ['bob', 'bob@campusmart.local', 'B0b-the-builder', 'customer', 80],
    ['charlie', 'charlie@campusmart.local', 'charlie#pwd', 'customer', 45],
    ['diane', 'diane@campusmart.local', 'Diane_1999', 'customer', 200],
    ['eve', 'eve@campusmart.local', 'eve-likes-cookies', 'customer', 60],
  ].map(([username, email, pwd, role, balance]) => ({ username, email, password: sha256(pwd), role, balance })),

  products: [
    ['CampusMart Hoodie', 'Warm grey hoodie with the campus logo.', 39.9, 'Clothing', 'hoodie.svg'],
    ['Classic T-Shirt', 'White cotton t-shirt, unisex fit.', 15, 'Clothing', 'tshirt.svg'],
    ['Baseball Cap', 'Navy cap, adjustable strap.', 12.5, 'Clothing', 'cap.svg'],
    ['Exam Survival Socks', 'Lucky socks for finals week.', 7.9, 'Clothing', 'socks.svg'],
    ['Lab Notebook A4', '120 squared pages, hard cover.', 6.5, 'Stationery', 'notebook.svg'],
    ['Engineer Pen Set', 'Set of 4 fine-liner pens.', 9.9, 'Stationery', 'pens.svg'],
    ['Sticky Notes Pack', '6 colours, 100 sheets each.', 4.2, 'Stationery', 'notes.svg'],
    ['Scientific Calculator', 'Allowed in most exams (check first!).', 24.9, 'Stationery', 'calculator.svg'],
    ['Steel Water Bottle', '750 ml, keeps drinks cold 24 h.', 18, 'Accessories', 'bottle.svg'],
    ['Laptop Sleeve 15"', 'Padded sleeve in campus colours.', 22, 'Accessories', 'sleeve.svg'],
    ['USB-C Hub', '4 ports: 2 USB-A, HDMI, USB-C PD.', 29.9, 'Electronics', 'hub.svg'],
    ['Wireless Mouse', 'Silent clicks, perfect for the library.', 14.9, 'Electronics', 'mouse.svg'],
    ['Noise-Cancelling Earbuds', 'Focus anywhere on campus.', 59, 'Electronics', 'earbuds.svg'],
    ['Coffee Mug', 'Ceramic mug: "It compiles on my machine".', 9.5, 'Accessories', 'mug.svg'],
    ['Campus Tote Bag', 'Recycled canvas tote bag.', 8, 'Accessories', 'tote.svg'],
    ['Sticker Pack', '10 nerdy laptop stickers.', 3.5, 'Accessories', 'stickers.svg'],
    ['Desk Lamp LED', 'Three brightness levels, USB powered.', 19.9, 'Electronics', 'lamp.svg'],
    ['Graduation Teddy Bear', 'Bear with cap and gown.', 16, 'Gifts', 'bear.svg'],
    ['Campus Mascot Plush', 'Our beloved owl mascot.', 13, 'Gifts', 'owl.svg'],
    ['Gift Card 20 EUR', 'Give the gift of choice.', 20, 'Gifts', 'giftcard.svg'],
  ].map(([name, description, price, category, image]) => ({ name, description, price, category, image: '/images/products/' + image, hidden: 0 })),

  reviews: [
    // [product_id, user_id, rating, comment]
    [1, 2, 5, 'Super comfy, I wear it every day.'],
    [1, 3, 4, 'Nice, but runs a bit large.'],
    [8, 4, 5, 'Saved my statistics exam.'],
    [13, 5, 3, 'Good sound, battery could be better.'],
    [14, 6, 5, 'The quote is so true.'],
  ],

  coupons: [
    ['WELCOME10', 10],
    ['STUDENT20', 20],
  ],

  secrets: [
    // [name, value]
    ['payment_api_endpoint', 'https://payments.campusmart.local/v1'],
    ['backup_schedule', 'daily 03:00'],
  ],

  orders: [
    // [user_id, note, items: [product_id, qty]]
    [2, 'Please deliver to building A', [[1, 1], [5, 2]]],
    [3, '', [[11, 1]]],
    [5, 'Gift wrap please', [[18, 1], [20, 1]]],
    [4, '', [[8, 1], [6, 1]]],
  ],
};
