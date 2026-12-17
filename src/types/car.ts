export interface CarSpecs {
  engine: string;
  power: string;
  speed: string;
  accel: string;
  gear: string;
  weight: string;
}

export interface CustomSpec {
  label: string;
  value: string;
}

export interface FeatureGroup {
  heading: string;
  points: string[];
}

export interface FlashSaleOffer {
  active: boolean;
  discountPercent: number;
  dealPrice?: number;
  badgeText?: string;
  endsAt?: string;
}

export interface LeaseToOwnOffer {
  active: boolean;
  monthlyPrice: number;
  yearlyPrice: number;
  downPayment: number;
  durationMonths: number;
  totalOwnPrice: number;
}

export interface CarDocument {
  id: string;
  name: string;
  brand: string;
  category: string;
  categories?: string[];
  location: string;
  dailyRate: number;
  originalDailyRate: number;
  weeklyRate: number;
  originalWeeklyRate?: number;
  monthlyRate: number;
  originalMonthlyRate: number;
  images: string[];
  description: string;
  specs: CarSpecs;
  customSpecs?: CustomSpec[];
  features: string[];
  featureGroups?: FeatureGroup[];
  flashSale: FlashSaleOffer;
  leaseToOwn?: LeaseToOwnOffer;
  featuredOnHome: boolean; // Flag to select whether car shows on the storefront Home Page
  order?: number; // Display position number (1 = first, 2 = second, etc.)
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDocument {
  id: string;
  slug: string;
  name: string;
  headline?: string;
  description?: string;
  heroTag?: string;
  image?: string;
  topCtaImage?: string;
  carsCount?: string | number;
  featuredOnHome: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandDocument {
  id: string;
  slug: string;
  name: string;
  headline?: string;
  description?: string;
  heroTag?: string;
  image?: string;
  logo?: string;
  carsCount?: string | number;
  country?: string;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export const INITIAL_CATEGORIES: CategoryDocument[] = [
  {
    id: "cat-supercars",
    slug: "rent-supercars",
    name: "Rent Supercars",
    headline: "Dubai Supercar Rental",
    description: "Experience adrenaline-fueled acceleration and iconic prestige with Dubai's finest exotic supercars.",
    heroTag: "EXOTIC & HIGH PERFORMANCE",
    image: "/supercars.webp",
    topCtaImage: "/supercars.webp",
    featuredOnHome: true,
    order: 1
  },
  {
    id: "cat-luxury",
    slug: "rent-luxury",
    name: "Rent Luxury",
    headline: "Luxury Cars in Dubai",
    description: "Immerse yourself in supreme comfort, refined craftsmanship, and royal elegance.",
    heroTag: "ROYAL CHAUFFEUR & VIP CLASS",
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80",
    topCtaImage: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1600&q=80",
    featuredOnHome: true,
    order: 2
  },
  {
    id: "cat-suv",
    slug: "rent-suv",
    name: "Rent SUV",
    headline: "Luxury SUV Rental Dubai",
    description: "Conquer city avenues and desert dunes in premium prestige and commanding luxury SUVs.",
    heroTag: "COMMANDING ELEVATION & ROAD PRESENCE",
    image: "https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&w=600&q=80",
    topCtaImage: "https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&w=1600&q=80",
    featuredOnHome: true,
    order: 3
  },
  {
    id: "cat-1795763153537-cx3b",
    slug: "rent-convertible",
    name: "Rent Convertible",
    headline: "Convertible Car Hire Dubai",
    description: "Drop the top along Jumeirah Beach Road and Dubai Marina with open-air coastal luxury.",
    heroTag: "OPEN AIR EMIRATES COASTAL CRUISE",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80",
    topCtaImage: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=80",
    featuredOnHome: true,
    order: 4
  }
];

export const INITIAL_BRANDS: BrandDocument[] = [
  { id: "nissan", slug: "nissan", name: "Nissan", country: "Japan", headline: "Nissan Patrol VIP Rental", heroTag: "OFFICIAL DUBAI NISSAN FLEET", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80", order: 1 },
  { id: "chevrolet", slug: "chevrolet", name: "Chevrolet", country: "United States", headline: "Chevrolet Corvette & Camaro Rental", heroTag: "OFFICIAL DUBAI CHEVROLET FLEET", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80", order: 2 },
  { id: "ford", slug: "ford", name: "Ford", country: "United States", headline: "Ford Mustang & GT Rental", heroTag: "OFFICIAL DUBAI FORD FLEET", image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80", order: 3 },
  { id: "dodge", slug: "dodge", name: "Dodge", country: "United States", headline: "Dodge Hellcat & Charger Rental", heroTag: "OFFICIAL DUBAI DODGE FLEET", image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&q=80", order: 4 },
  { id: "mercedes", slug: "mercedes", name: "Mercedes-Benz", country: "Germany", headline: "Mercedes-Benz Rental Dubai", heroTag: "OFFICIAL DUBAI MERCEDES FLEET", image: "https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&w=600&q=80", order: 5 },
  { id: "mini-cooper", slug: "mini-cooper", name: "Mini Cooper", country: "United Kingdom", headline: "Mini Cooper Rental Dubai", heroTag: "OFFICIAL DUBAI MINI FLEET", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80", order: 6 },
  { id: "bmw", slug: "bmw", name: "BMW", country: "Germany", headline: "BMW M-Power Rental Dubai", heroTag: "OFFICIAL DUBAI BMW FLEET", image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80", order: 7 },
  { id: "audi", slug: "audi", name: "Audi", country: "Germany", headline: "Audi RS Performance Dubai", heroTag: "OFFICIAL DUBAI AUDI FLEET", image: "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=600&q=80", order: 8 },
  { id: "infiniti", slug: "infiniti", name: "Infiniti", country: "Japan", headline: "Infiniti VIP Rental", heroTag: "OFFICIAL DUBAI INFINITI FLEET", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80", order: 9 },
  { id: "range-rover", slug: "range-rover", name: "Range Rover", country: "United Kingdom", headline: "Range Rover Rental Dubai", heroTag: "OFFICIAL DUBAI RANGE ROVER FLEET", image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&q=80", order: 10 },
  { id: "lamborghini", slug: "lamborghini", name: "Lamborghini", country: "Italy", headline: "Lamborghini Rental Dubai", heroTag: "OFFICIAL DUBAI LAMBORGHINI FLEET", image: "https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=600&q=80", order: 11 },
  { id: "ferrari", slug: "ferrari", name: "Ferrari", country: "Italy", headline: "Ferrari Rental Dubai", heroTag: "OFFICIAL DUBAI FERRARI FLEET", image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80", order: 12 },
  { id: "rolls-royce", slug: "rolls-royce", name: "Rolls-Royce", country: "United Kingdom", headline: "Rolls-Royce Chauffeur Dubai", heroTag: "OFFICIAL DUBAI ROLLS-ROYCE FLEET", image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80", order: 13 },
  { id: "porsche", slug: "porsche", name: "Porsche", country: "Germany", headline: "Porsche Rental Dubai", heroTag: "OFFICIAL DUBAI PORSCHE FLEET", image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=600&q=80", order: 14 },
  { id: "bentley", slug: "bentley", name: "Bentley", country: "United Kingdom", headline: "Bentley Luxury Rental Dubai", heroTag: "OFFICIAL DUBAI BENTLEY FLEET", image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80", order: 15 },
  { id: "cadillac", slug: "cadillac", name: "Cadillac", country: "United States", headline: "Cadillac Escalade Rental Dubai", heroTag: "OFFICIAL DUBAI CADILLAC FLEET", image: "https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&w=600&q=80", order: 16 },
  { id: "mclaren", slug: "mclaren", name: "McLaren", country: "United Kingdom", headline: "McLaren Rental Dubai", heroTag: "OFFICIAL DUBAI MCLAREN FLEET", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80", order: 17 },
  { id: "corvette", slug: "corvette", name: "Corvette", country: "United States", headline: "Corvette Stingray Rental Dubai", heroTag: "OFFICIAL DUBAI CORVETTE FLEET", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80", order: 18 },
  { id: "chrysler", slug: "chrysler", name: "Chrysler", country: "United States", headline: "Chrysler 300 VIP Rental", heroTag: "OFFICIAL DUBAI CHRYSLER FLEET", image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80", order: 19 },
  { id: "jeep", slug: "jeep", name: "Jeep", country: "United States", headline: "Jeep Wrangler Rubicon Rental", heroTag: "OFFICIAL DUBAI JEEP FLEET", image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&q=80", order: 20 },
  { id: "jaguar", slug: "jaguar", name: "Jaguar", country: "United Kingdom", headline: "Jaguar F-Type Rental Dubai", heroTag: "OFFICIAL DUBAI JAGUAR FLEET", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80", order: 21 },
  { id: "gmc", slug: "gmc", name: "GMC", country: "United States", headline: "GMC Yukon Denali Rental", heroTag: "OFFICIAL DUBAI GMC FLEET", image: "https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&w=600&q=80", order: 22 },
  { id: "maserati", slug: "maserati", name: "Maserati", country: "Italy", headline: "Maserati MC20 & Ghibli Rental", heroTag: "OFFICIAL DUBAI MASERATI FLEET", image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=600&q=80", order: 23 },
  { id: "kia", slug: "kia", name: "Kia", country: "South Korea", headline: "Kia Premium Rental", heroTag: "OFFICIAL DUBAI KIA FLEET", image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&q=80", order: 24 },
  { id: "toyota", slug: "toyota", name: "Toyota", country: "Japan", headline: "Toyota Land Cruiser Rental", heroTag: "OFFICIAL DUBAI TOYOTA FLEET", image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80", order: 25 },
  { id: "tesla", slug: "tesla", name: "Tesla", country: "United States", headline: "Tesla Model S & X Plaid Rental", heroTag: "OFFICIAL DUBAI TESLA FLEET", image: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=600&q=80", order: 26 },
  { id: "lincoln", slug: "lincoln", name: "Lincoln", country: "United States", headline: "Lincoln Navigator VIP Rental", heroTag: "OFFICIAL DUBAI LINCOLN FLEET", image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80", order: 27 },
  { id: "citroen", slug: "citroen", name: "Citroen", country: "France", headline: "Citroen Premium Rental", heroTag: "OFFICIAL DUBAI CITROEN FLEET", image: "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&q=80", order: 28 },
  { id: "brabus", slug: "brabus", name: "Brabus", country: "Germany", headline: "Brabus 800 Widestar Rental", heroTag: "OFFICIAL DUBAI BRABUS FLEET", image: "https://images.unsplash.com/photo-1520050206274-a1ae44613e6d?auto=format&fit=crop&w=600&q=80", order: 29 }
];

export const INITIAL_FLEET: CarDocument[] = [];
