import {
  ShoppingCart,
  Restaurant,
  LocalGasStation,
  DirectionsCar,
  Flight,
  SportsEsports,
  CreditCard,
  ContentCut,
  CardGiftcard,
  LocalHospital,
  MoreHoriz,
  Work,
  Celebration,
  Computer,
  Undo,
  AttachMoney,
  Label,
  Home,
  Pets,
  FitnessCenter,
  School,
  LocalCafe,
  PhoneAndroid,
  Movie,
  MusicNote,
  ChildCare,
  ElectricBolt,
  Wifi,
  SportsBar,
  Checkroom,
  Construction,
  BeachAccess,
  Spa,
  SportsSoccer,
  LocalPharmacy,
  Build,
} from '@mui/icons-material';

export const EXPENSE_CATEGORIES = [
  { id: 'grocery', name: 'Grocery', icon: ShoppingCart, color: '#4caf50' },
  { id: 'eating_out', name: 'Eating Out', icon: Restaurant, color: '#ff9800' },
  { id: 'vehicle_fuel', name: 'Vehicle Fuel', icon: LocalGasStation, color: '#f44336' },
  { id: 'vehicle_maintenance', name: 'Vehicle Maintenance', icon: DirectionsCar, color: '#9c27b0' },
  { id: 'traveling', name: 'Traveling', icon: Flight, color: '#2196f3' },
  { id: 'leisure', name: 'Leisure', icon: SportsEsports, color: '#e91e63' },
  { id: 'loans', name: 'Loans', icon: CreditCard, color: '#607d8b' },
  { id: 'grooming', name: 'Grooming', icon: ContentCut, color: '#795548' },
  { id: 'gifts', name: 'Gifts', icon: CardGiftcard, color: '#ff5722' },
  { id: 'medical', name: 'Medical', icon: LocalHospital, color: '#00bcd4' },
  { id: 'other', name: 'Other', icon: MoreHoriz, color: '#9e9e9e' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', icon: Work, color: '#4caf50' },
  { id: 'bonus', name: 'Bonus', icon: Celebration, color: '#ff9800' },
  { id: 'freelance', name: 'Freelance', icon: Computer, color: '#2196f3' },
  { id: 'refund', name: 'Refund', icon: Undo, color: '#9c27b0' },
  { id: 'other_income', name: 'Other Income', icon: AttachMoney, color: '#607d8b' },
];

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Merge built-in + custom categories
export const getExpenseCategories = (customCategories = []) => [
  ...EXPENSE_CATEGORIES,
  ...customCategories.map((c) => ({ ...c, icon: getIconByName(c.iconName) })),
];

// Curated icon options available for custom categories
export const CUSTOM_ICON_OPTIONS = [
  { name: 'ShoppingCart', component: ShoppingCart, label: 'Shopping' },
  { name: 'Restaurant', component: Restaurant, label: 'Restaurant' },
  { name: 'LocalGasStation', component: LocalGasStation, label: 'Fuel' },
  { name: 'DirectionsCar', component: DirectionsCar, label: 'Car' },
  { name: 'Flight', component: Flight, label: 'Travel' },
  { name: 'SportsEsports', component: SportsEsports, label: 'Gaming' },
  { name: 'CreditCard', component: CreditCard, label: 'Credit Card' },
  { name: 'ContentCut', component: ContentCut, label: 'Grooming' },
  { name: 'CardGiftcard', component: CardGiftcard, label: 'Gift' },
  { name: 'LocalHospital', component: LocalHospital, label: 'Medical' },
  { name: 'Home', component: Home, label: 'Home' },
  { name: 'Pets', component: Pets, label: 'Pets' },
  { name: 'FitnessCenter', component: FitnessCenter, label: 'Fitness' },
  { name: 'School', component: School, label: 'Education' },
  { name: 'LocalCafe', component: LocalCafe, label: 'Cafe' },
  { name: 'PhoneAndroid', component: PhoneAndroid, label: 'Phone' },
  { name: 'Computer', component: Computer, label: 'Tech' },
  { name: 'Movie', component: Movie, label: 'Movie' },
  { name: 'MusicNote', component: MusicNote, label: 'Music' },
  { name: 'ChildCare', component: ChildCare, label: 'Kids' },
  { name: 'ElectricBolt', component: ElectricBolt, label: 'Electricity' },
  { name: 'Wifi', component: Wifi, label: 'Internet' },
  { name: 'SportsBar', component: SportsBar, label: 'Bar' },
  { name: 'Checkroom', component: Checkroom, label: 'Clothing' },
  { name: 'Construction', component: Construction, label: 'Repairs' },
  { name: 'BeachAccess', component: BeachAccess, label: 'Vacation' },
  { name: 'Spa', component: Spa, label: 'Spa' },
  { name: 'SportsSoccer', component: SportsSoccer, label: 'Sports' },
  { name: 'LocalPharmacy', component: LocalPharmacy, label: 'Pharmacy' },
  { name: 'Build', component: Build, label: 'Maintenance' },
  { name: 'MoreHoriz', component: MoreHoriz, label: 'Other' },
];

export const getIconByName = (name) => {
  const found = CUSTOM_ICON_OPTIONS.find((i) => i.name === name);
  return found?.component || Label;
};

export const getCategoryById = (id, type = 'expense', customCategories = []) => {
  const categories =
    type === 'income'
      ? INCOME_CATEGORIES
      : getExpenseCategories(customCategories);
  const found = categories.find((cat) => cat.id === id);
  if (found) return found;
  // For custom categories, resolve icon from stored iconName
  const custom = customCategories.find((c) => c.id === id);
  if (custom) return { ...custom, icon: getIconByName(custom.iconName) };
  return { id, name: id, icon: Label, color: '#9e9e9e' };
};

export const getAllCategories = (customCategories = []) => [
  ...getExpenseCategories(customCategories),
  ...INCOME_CATEGORIES,
];
