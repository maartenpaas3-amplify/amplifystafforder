import { Category, MenuItem } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'entrees', name: 'Entrées', icon: 'Salad' },
  { id: 'pates_risottos', name: 'Pâtes / Risottos', icon: 'UtensilsCrossed' },
  { id: 'plats', name: 'Plats', icon: 'Beef' },
  { id: 'desserts', name: 'Desserts', icon: 'Cake' },
  { id: 'boissons', name: 'Boissons', icon: 'Wine' },
];

export const MENU_ITEMS: MenuItem[] = [
  // Entrées
  {
    id: 'entree-1',
    name: 'Bruschetta al Pomodoro',
    frenchCategory: 'Entrées',
    categoryId: 'entrees',
    price: 8.5,
    description: 'Pain de campagne grillé, tomates fraîches marinées au basilic, ail et huile d\'olive extra vierge.',
    popular: true,
  },
  {
    id: 'entree-2',
    name: 'Carpaccio de Boeuf',
    frenchCategory: 'Entrées',
    categoryId: 'entrees',
    price: 12.0,
    description: 'Fines tranches de boeuf cru, rucola, copeaux de parmesan AOP, filet de citron.',
  },
  {
    id: 'entree-3',
    name: 'Burrata et Jambon',
    frenchCategory: 'Entrées',
    categoryId: 'entrees',
    price: 14.5,
    description: 'Burrata de Pouilles onctueuse, jambon de Parme AOP affiné 18 mois, roquette et huile de basilic.',
    popular: true,
  },

  // Pâtes / Risottos
  {
    id: 'pate-1',
    name: 'Spaghetti alla Carbonara',
    frenchCategory: 'Pâtes / Risottos',
    categoryId: 'pates_risottos',
    price: 15.0,
    description: 'Recette romaine traditionnelle au Guanciale croustillant, jaunes d\'oeufs bio, Pecorino Romano et poivre noir.',
    popular: true,
  },
  {
    id: 'pate-2',
    name: 'Risotto aux Champignons',
    frenchCategory: 'Pâtes / Risottos',
    categoryId: 'pates_risottos',
    price: 17.5,
    description: 'Riz Carnaroli crémeux, cèpes sauvages, beurre de sauge et Parmesan 24 mois.',
  },
  {
    id: 'pate-3',
    name: 'Tagliatelles à la Truffe',
    frenchCategory: 'Pâtes / Risottos',
    categoryId: 'pates_risottos',
    price: 21.0,
    description: 'Pâtes fraîches fabriquées sur place, crème de truffe noire d\'été, beurre fermier et parmesan râpé.',
    popular: true,
  },

  // Plats
  {
    id: 'plat-1',
    name: 'Ossobuco à la Milanaise',
    frenchCategory: 'Plats',
    categoryId: 'plats',
    price: 24.0,
    description: 'Jarret de veau braisé à la gremolata d\'agrumes et vin blanc, servi avec son risotto au safran.',
    popular: true,
  },
  {
    id: 'plat-2',
    name: 'Poulet Parmigiana',
    frenchCategory: 'Plats',
    categoryId: 'plats',
    price: 19.5,
    description: 'Escalope de poulet panée croustillante, sauce tomate San Marzano et mozzarella di Bufala gratinée.',
  },
  {
    id: 'plat-3',
    name: 'Bar au Four',
    frenchCategory: 'Plats',
    categoryId: 'plats',
    price: 23.0,
    description: 'Filet de bar rôti au four avec herbes méditerranéennes, olives Taggiasche et poêlée de légumes de saison.',
  },

  // Desserts
  {
    id: 'dessert-1',
    name: 'Tiramisù',
    frenchCategory: 'Desserts',
    categoryId: 'desserts',
    price: 7.5,
    description: 'Véritable tiramisù vénitien au mascarpone léger, biscuits cuillère imbibés d\'espresso et cacao amer.',
    popular: true,
  },
  {
    id: 'dessert-2',
    name: 'Panna Cotta',
    frenchCategory: 'Desserts',
    categoryId: 'desserts',
    price: 6.5,
    description: 'Panna cotta à la vanille de Madagascar, nappée de coulis maison aux fruits rouges frais.',
  },
  {
    id: 'dessert-3',
    name: 'Cannoli Siciliens',
    frenchCategory: 'Desserts',
    categoryId: 'desserts',
    price: 7.0,
    description: 'Tube croustillant sicilien garni à la minute de ricotta douce, pépites de chocolat et pistaches grillées.',
  },

  // Boissons
  {
    id: 'boisson-1',
    name: 'Vin de la Maison',
    frenchCategory: 'Boissons',
    categoryId: 'boissons',
    price: 5.5,
    description: 'Verre de Chianti Classico AOP (Rouge) ou Pinot Grigio DOC (Blanc) - 15cl.',
  },
  {
    id: 'boisson-2',
    name: 'Limoncello',
    frenchCategory: 'Boissons',
    categoryId: 'boissons',
    price: 4.5,
    description: 'Liqueur artisanale glacée aux citrons de la côte amalfitaine - 4cl.',
  },
  {
    id: 'boisson-3',
    name: 'Espresso',
    frenchCategory: 'Boissons',
    categoryId: 'boissons',
    price: 2.5,
    description: 'Café pur arabica torréfié selon la tradition napolitaine.',
  },
  {
    id: 'boisson-4',
    name: 'Eau Gazeuse',
    frenchCategory: 'Boissons',
    categoryId: 'boissons',
    price: 3.5,
    description: 'San Pellegrino fraîche - Bouteille 50cl.',
  },
];

// Preset option chips for fast waiter selection
export const PRESET_NOTES: Record<string, string[]> = {
  general: [
    'Sans oignons',
    'Sauce à part',
    'Sans gluten',
    'Sans fromage',
    'En entrée d\'abord',
    'Servir tout ensemble',
    'Urgent',
  ],
  plats: [
    'Cuisson saignante',
    'Cuisson à point',
    'Cuisson bien cuite',
    'Sans sel ajouté',
  ],
  pates_risottos: [
    'Extra Parmesan',
    'Piment à part',
    'Pâtes bien cuites',
    'Al dente',
  ],
  boissons: [
    'Avec glaçons',
    'Sans glaçons',
    'Tranche de citron',
  ],
  desserts: [
    'Avec bougie d\'anniversaire',
    'Sans coulis',
    'Cuillères en plus',
  ],
};

export const WAITERS = [
  { id: 'w1', name: 'Marco', avatar: '👨‍🍳', badge: 'Carré 1' },
  { id: 'w2', name: 'Julie', avatar: '👩‍🍳', badge: 'Carré 2' },
  { id: 'w3', name: 'Thomas', avatar: '👨‍💼', badge: 'Terrasse' },
  { id: 'w4', name: 'Chiara', avatar: '👩‍💼', badge: 'Bar & VIP' },
];
