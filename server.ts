import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;

// In-memory backend database for demo
let ordersStore = [
  {
    id: 'ART-101',
    tableNumber: 3,
    serverName: 'Marco',
    type: 'Sur Place',
    status: 'PREPARING',
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    totalAmount: 39.5,
    isFollowUp: false,
    items: [
      {
        itemId: 'entree-1',
        name: 'Bruschetta al Pomodoro',
        price: 8.5,
        quantity: 2,
        categoryId: 'entrees',
        presetNotes: ['En entrée d\'abord'],
      },
      {
        itemId: 'plat-1',
        name: 'Ossobuco à la Milanaise',
        price: 24.0,
        quantity: 1,
        categoryId: 'plats',
        notes: 'Bien chaud',
      },
      {
        itemId: 'boisson-1',
        name: 'Vin de la Maison',
        price: 5.5,
        quantity: 1,
        categoryId: 'boissons',
      },
    ],
  },
  {
    id: 'ART-102',
    tableNumber: 8,
    serverName: 'Julie',
    type: 'Sur Place',
    status: 'NEW',
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    totalAmount: 43.5,
    isFollowUp: false,
    items: [
      {
        itemId: 'pate-1',
        name: 'Spaghetti alla Carbonara',
        price: 15.0,
        quantity: 1,
        categoryId: 'pates_risottos',
        presetNotes: ['Extra Parmesan'],
      },
      {
        itemId: 'pate-3',
        name: 'Tagliatelles à la Truffe',
        price: 21.0,
        quantity: 1,
        categoryId: 'pates_risottos',
      },
      {
        itemId: 'boisson-4',
        name: 'Eau Gazeuse',
        price: 3.5,
        quantity: 2,
        categoryId: 'boissons',
        presetNotes: ['Tranche de citron'],
      },
    ],
  },
];

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get('/api/orders', (req, res) => {
    res.json(ordersStore);
  });

  app.post('/api/orders', (req, res) => {
    const newOrder = req.body;
    if (!newOrder || !newOrder.id) {
      return res.status(400).json({ error: 'Données de commande invalides' });
    }
    // Prevent duplicate insert if already posted by client
    const exists = ordersStore.some((o) => o.id === newOrder.id);
    if (!exists) {
      ordersStore.unshift(newOrder);
    }
    res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const orderIndex = ordersStore.findIndex((o) => o.id === id);
    if (orderIndex !== -1) {
      ordersStore[orderIndex].status = status;
      ordersStore[orderIndex].updatedAt = new Date().toISOString();
      res.json(ordersStore[orderIndex]);
    } else {
      res.status(404).json({ error: 'Commande introuvable' });
    }
  });

  app.post('/api/orders/reset', (req, res) => {
    ordersStore = [
      {
        id: 'ART-101',
        tableNumber: 3,
        serverName: 'Marco',
        type: 'Sur Place',
        status: 'PREPARING',
        createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        totalAmount: 39.5,
        isFollowUp: false,
        items: [
          {
            itemId: 'entree-1',
            name: 'Bruschetta al Pomodoro',
            price: 8.5,
            quantity: 2,
            categoryId: 'entrees',
            presetNotes: ['En entrée d\'abord'],
          },
          {
            itemId: 'plat-1',
            name: 'Ossobuco à la Milanaise',
            price: 24.0,
            quantity: 1,
            categoryId: 'plats',
            notes: 'Bien chaud',
          },
          {
            itemId: 'boisson-1',
            name: 'Vin de la Maison',
            price: 5.5,
            quantity: 1,
            categoryId: 'boissons',
          },
        ],
      },
    ];
    res.json({ message: 'Réinitialisation effectuée' });
  });

  // Vite middleware in dev mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Artigiano Staff App running on http://localhost:${PORT}`);
  });
}

startServer();
