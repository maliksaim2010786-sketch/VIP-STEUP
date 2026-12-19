import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json());

  // In-memory data store for Admin CMS
  let menuData = [
    {
      id: '1',
      name: 'VIP Ultimate Smash Burger',
      category: 'BURGERS',
      price: 1250,
      description: 'Double smashed Angus beef patties, molten cheddar cheese, caramelized onions, crisp lettuce, and signature VIP sauce on a toasted butter brioche bun.',
      image: '/src/assets/images/food_signature_burger_1797661713035.jpg',
      badge: 'Best Seller'
    },
    {
      id: '2',
      name: 'Royal Pepperoni Supreme Pizza',
      category: 'PIZZA',
      price: 1850,
      description: 'Wood-fired crust loaded with double pepperoni, bubbling mozzarella cheese, fresh Italian basil, and artisanal tomato herb sauce.',
      image: '/src/assets/images/food_supreme_pizza_1797661713979.jpg',
      badge: 'Chef Choice'
    },
    {
      id: '3',
      name: 'VIP Feast Platter',
      category: 'FAST FOOD',
      price: 3499,
      description: 'The legendary sharing platter featuring 2 VIP Burgers, crispy buffalo wings, loaded bacon & cheese fries, onion rings, and dipping sauces.',
      image: '/src/assets/images/food_family_feast_deal_1797661713515.jpg',
      badge: 'Must Try'
    },
    {
      id: '4',
      name: 'Truffle Mushroom Swiss Burger',
      category: 'BURGERS',
      price: 1390,
      description: 'Smashed beef patty, sautéed wild mushrooms, Swiss cheese, and creamy truffle aioli in a artisanal bun.',
      image: '/src/assets/images/food_signature_burger_1797661713035.jpg'
    },
    {
      id: '5',
      name: 'BBQ Fire Chicken Pizza',
      category: 'PIZZA',
      price: 1750,
      description: 'Grilled smoky BBQ chicken, red onions, bell peppers, jalapeños, and generous extra cheese.',
      image: '/src/assets/images/food_supreme_pizza_1797661713979.jpg'
    },
    {
      id: '6',
      name: 'Crispy Zinger Burger',
      category: 'BURGERS',
      price: 950,
      description: 'Extra crispy golden fried chicken breast, spicy mayo, crisp iceberg lettuce, and cheese slice.',
      image: '/src/assets/images/hero_vip_burger_feast_1797661713027.jpg'
    },
    {
      id: '7',
      name: 'Loaded Cheese Fries',
      category: 'SIDES',
      price: 590,
      description: 'Golden French fries drenched in warm melted cheddar, jalapeño slices, and crispy beef bits.',
      image: '/src/assets/images/food_family_feast_deal_1797661713515.jpg'
    },
    {
      id: '8',
      name: 'VIP Special Mint Mojito',
      category: 'DRINKS',
      price: 390,
      description: 'Refreshing blend of fresh mint leaves, lime juice, sparkling soda, and crushed ice.',
      image: '/src/assets/images/hero_vip_burger_feast_1797661713027.jpg'
    }
  ];

  let dealsData = [
    {
      id: 'd1',
      title: 'Family Feast Combo',
      price: 3999,
      originalPrice: 4800,
      description: '2 Large Burgers, 1 Large Pizza, 1 Family Fries, 1.5L Drink & 4 Dips.',
      image: '/src/assets/images/food_family_feast_deal_1797661713515.jpg',
      badge: 'Save 20%'
    },
    {
      id: 'd2',
      title: 'BFF Burger Duo',
      price: 2199,
      originalPrice: 2650,
      description: '2 Signature Smash Burgers, 2 Regular Fries, and 2 Soft Drinks.',
      image: '/src/assets/images/food_signature_burger_1797661713035.jpg',
      badge: 'Popular'
    },
    {
      id: 'd3',
      title: 'Midnight Cravings Deal',
      price: 1499,
      originalPrice: 1850,
      description: '1 Zinger Burger, 6 Spicy Wings, Regular Fries & Drink.',
      image: '/src/assets/images/food_supreme_pizza_1797661713979.jpg',
      badge: 'Hot Deal'
    }
  ];

  let ordersData: any[] = [
    {
      id: 'ORD-8492',
      name: 'Hamza Ali',
      phone: '0300-1234567',
      address: 'House 123, Block C, Gulberg, Lahore',
      items: [{ name: 'VIP Ultimate Smash Burger', quantity: 2, price: 1250 }],
      total: 2500,
      date: '2026-12-19 00:10',
      status: 'Preparing'
    }
  ];

  // API Routes
  app.get('/api/menu', (req, res) => {
    res.json(menuData);
  });

  app.post('/api/menu', (req, res) => {
    const newItem = req.body;
    if (!newItem.id) {
      newItem.id = Date.now().toString();
    }
    const index = menuData.findIndex(i => i.id === newItem.id);
    if (index >= 0) {
      menuData[index] = newItem;
    } else {
      menuData.push(newItem);
    }
    res.json({ success: true, menu: menuData });
  });

  app.delete('/api/menu/:id', (req, res) => {
    const { id } = req.params;
    menuData = menuData.filter(i => i.id !== id);
    res.json({ success: true, menu: menuData });
  });

  app.get('/api/deals', (req, res) => {
    res.json(dealsData);
  });

  app.post('/api/deals', (req, res) => {
    const newDeal = req.body;
    if (!newDeal.id) {
      newDeal.id = 'd_' + Date.now();
    }
    const index = dealsData.findIndex(d => d.id === newDeal.id);
    if (index >= 0) {
      dealsData[index] = newDeal;
    } else {
      dealsData.push(newDeal);
    }
    res.json({ success: true, deals: dealsData });
  });

  app.delete('/api/deals/:id', (req, res) => {
    const { id } = req.params;
    dealsData = dealsData.filter(d => d.id !== id);
    res.json({ success: true, deals: dealsData });
  });

  app.get('/api/orders', (req, res) => {
    res.json(ordersData);
  });

  app.post('/api/orders', (req, res) => {
    const order = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      ...req.body,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Pending'
    };
    ordersData.unshift(order);
    res.json({ success: true, order });
  });

  app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    if (password === 'webstudio295') {
      res.json({ success: true, token: 'vip_admin_auth_token_295' });
    } else {
      res.status(401).json({ success: false, message: 'Invalid Admin Password. Hint: webstudio295' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
