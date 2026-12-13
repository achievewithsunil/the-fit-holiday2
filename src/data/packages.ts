export type PackageCategory = 'all' | 'mountains' | 'spiritual' | 'coastal';

export type BoardingCity = 'Ambikapur' | 'Bilaspur' | 'Raipur';

export interface PackageTier {
  id: 'sleeper' | '3ac' | 'luxury';
  name: string;
  price: number;
  summary: string;
  perks: string[];
}

export interface ItineraryDay {
  day: string;
  title: string;
  description: string;
}

export interface HolidayPackage {
  id: string;
  slug: string;
  category: Exclude<PackageCategory, 'all'>;
  title: string;
  subtitle: string;
  kicker: string;
  duration: string;
  priceLabel: string;
  startingPrice: number;
  imageUrl: string;
  imageAlt: string;
  boardingCities: BoardingCity[];
  nextBatchDate: string;
  seatsNote: string;
  whatsappPrefill: string;
  highlights: string[];
  tiers: PackageTier[];
  itinerary: ItineraryDay[];
  included: string[];
  excluded: string[];
}

export const WHATSAPP_NUMBER = '917987318922';
export const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const CONSULTANT_NAME = 'Sunil Kumar';
export const CONSULTANT_PHONE_DISPLAY = '+91 7987318922';
export const BRAND_HANDLE = '@thefit.holiday';

export const HERO_IMAGE = {
  url: '/src/assets/images/hero_himalayan_sunrise_1797156026685.jpg',
  alt: 'Snow-capped Himalayan peaks and deodar pine valleys bathed in sunrise light',
};

export const GROUP_TRAVELERS_IMAGE = {
  url: '/src/assets/images/group_mountain_travelers_1797156030448.jpg',
  alt: 'Happy group of travelers celebrating at a snowy Himalayan mountain viewpoint',
};

export const FOUNDER_IMAGE = {
  url: '/src/assets/images/founder_sunil_portrait_1797156910313.jpg',
  alt: 'Sunil Kumar, Founder and Trip Consultant at Thefit Holiday',
};

export const BOARDING_CITIES: BoardingCity[] = ['Ambikapur', 'Bilaspur', 'Raipur'];

export const HOLIDAY_PACKAGES: HolidayPackage[] = [
  {
    id: 'manali',
    slug: 'manali',
    category: 'mountains',
    title: 'Ambikapur to Manali',
    subtitle: 'Train Ticket • Star Hotel • Rent-a-Car • Sightseeing + B/D',
    kicker: '12 Jan – 18 Jan',
    duration: '6N / 7D',
    priceLabel: 'Package Start',
    startingPrice: 8789,
    imageUrl: '/src/assets/images/manali_solang_valley_1797156027186.jpg',
    imageAlt: 'Snow-covered Solang Valley and pine forest in Manali',
    boardingCities: ['Ambikapur', 'Bilaspur', 'Raipur'],
    nextBatchDate: '12 Jan – 18 Jan 2027',
    seatsNote: '75+ travelers group batch',
    whatsappPrefill: 'Hi Sunil Kumar, I want details for the Manali package',
    highlights: [
      'Solang Valley snow activities & Atal Tunnel excursion',
      'Hadimba Devi Temple, Mall Road & Vashisht Hot Springs',
      'Kullu River Rafting point & Kasol valley stopover',
      'Group bonfire evening with acoustic music at the hotel',
    ],
    tiers: [
      {
        id: 'sleeper',
        name: 'Sleeper Class',
        price: 8789,
        summary: 'Confirmed Sleeper train + Volvo mountain transfer + 3-star twin/triple sharing.',
        perks: ['Round-trip Sleeper train tickets', '3-star scenic mountain hotel', 'Daily breakfast & dinner'],
      },
      {
        id: '3ac',
        name: '3rd AC Comfort',
        price: 10789,
        summary: 'Climate-controlled 3AC train coaches + priority Volvo seats + upgraded mountain-view rooms.',
        perks: ['Round-trip 3rd AC train tickets', 'Balcony mountain-view rooms', 'Daily breakfast & dinner'],
      },
      {
        id: 'luxury',
        name: 'Luxury Couple / Private',
        price: 13789,
        summary: '3rd AC train + private cab transfers for Manali local & Solang sightseeing.',
        perks: ['3rd AC train + Private Sedan/SUV', 'Boutique luxury resort room', 'Bonfire & candlelight dinner'],
      },
    ],
    itinerary: [
      {
        day: 'Day 01',
        title: 'Departure from Ambikapur / Bilaspur / Raipur',
        description: 'Group assembly at the railway station with your tour captain. Board the overnight train toward Delhi/Chandigarh with coordinated seating.',
      },
      {
        day: 'Day 02',
        title: 'Overnight Volvo Drive to Manali',
        description: 'Transfer onto our semi-sleeper AC Volvo coach in the evening for an overnight climb through Mandi and Kullu valley.',
      },
      {
        day: 'Day 03',
        title: 'Manali Local Sightseeing',
        description: 'Morning hotel check-in and fresh-up. Visit Hadimba Devi Temple, Van Vihar cedar forest, Tibetan Monastery, and evening stroll on Mall Road.',
      },
      {
        day: 'Day 04',
        title: 'Solang Valley & Atal Tunnel Snow Day',
        description: 'Full-day excursion to Solang Valley snow slopes and Atal Tunnel (weather permitting). Return for hot dinner and group bonfire.',
      },
      {
        day: 'Day 05',
        title: 'Kullu Valley, Naggar Castle & Kasol',
        description: 'Scenic drive along the Beas River with optional river rafting in Kullu, Shawl factory visit, and café time in Kasol before evening departure.',
      },
      {
        day: 'Day 06 – 07',
        title: 'Return Train & Arrival Home',
        description: 'Board the return train back to Chhattisgarh with memories and new travel friends, arriving home on Day 07 morning.',
      },
    ],
    included: [
      'Round-trip train tickets from Ambikapur, Bilaspur, or Raipur',
      'AC Volvo / Rent-a-Car mountain transfers & sightseeing cabs',
      '3 nights stay in verified 3-star Manali hotel',
      'Daily breakfast and dinner (pure veg & non-veg options)',
      'Dedicated trip coordinator throughout the journey',
    ],
    excluded: [
      'Lunches during transit and personal snacks',
      'Optional adventure tickets (paragliding, skiing, rafting)',
      'Rohtang Pass union cab permit if snow route opens',
    ],
  },
  {
    id: 'ujjain',
    slug: 'ujjain',
    category: 'spiritual',
    title: 'Ambikapur to Ujjain Yatra',
    subtitle: 'Mahakaleshwar Jyotirlinga • Mahakal Lok • Shipra Aarti',
    kicker: '1 Jyotirlinga Darshan',
    duration: '1N / 2D',
    priceLabel: 'Package Start',
    startingPrice: 5699,
    imageUrl: '/src/assets/images/ujjain_mahakal_ghats_1797156027079.jpg',
    imageAlt: 'Sacred illuminated Shipra River ghats and temple spires in Ujjain at twilight',
    boardingCities: ['Ambikapur', 'Bilaspur', 'Raipur'],
    nextBatchDate: 'Every Friday Departure',
    seatsNote: 'Family & Youth Darshan Batch',
    whatsappPrefill: 'Hi Sunil Kumar, I want details for the Ujjain Yatra package',
    highlights: [
      'Coordinated Shri Mahakaleshwar Jyotirlinga Darshan',
      'Evening walk through illuminated Shri Mahakal Lok Corridor',
      'Ram Ghat Shipra River Sandhya Aarti',
      'Kal Bhairav, Harsiddhi Mata & Mangalnath Temple circuit',
    ],
    tiers: [
      {
        id: 'sleeper',
        name: 'Sleeper Yatra',
        price: 5699,
        summary: 'Round-trip Sleeper train + clean hotel near temple + local e-rickshaw/cab sightseeing.',
        perks: ['Round-trip Sleeper train', 'Hotel stay near Mahakal temple', 'Breakfast & Satvik dinner'],
      },
      {
        id: '3ac',
        name: '3rd AC Comfort',
        price: 7099,
        summary: 'Round-trip 3rd AC train + AC deluxe rooms + guided temple circuit.',
        perks: ['Round-trip 3rd AC train', 'AC room near Mahakal Lok', 'Guided darshan assistance'],
      },
      {
        id: 'luxury',
        name: 'Family Private AC',
        price: 9299,
        summary: '3rd AC train + private AC Innova/Dzire for Ujjain & optional Omkareshwar day add-on.',
        perks: ['3rd AC train + Private AC cab', 'Premium boutique hotel', 'Priority itinerary support'],
      },
    ],
    itinerary: [
      {
        day: 'Day 01',
        title: 'Arrival, Mahakal Lok & Shipra Aarti',
        description: 'Reach Ujjain and check into your pre-booked hotel close to the temple complex. After rest and lunch, explore Harsiddhi Shaktipeeth, Shipra River Ram Ghat evening Aarti, and the grand Mahakal Lok Corridor.',
      },
      {
        day: 'Day 02',
        title: 'Mahakaleshwar Darshan & Temple Circuit',
        description: 'Early morning coordinated Mahakaleshwar Jyotirlinga Darshan followed by Kal Bhairav, Sandipani Ashram, and Mangalnath Temple. Evening return train home.',
      },
    ],
    included: [
      'Round-trip train tickets from Ambikapur / Bilaspur / Raipur',
      'Verified family-friendly hotel stay near Mahakaleshwar Temple',
      'Daily breakfast & dinner',
      'Local sightseeing transfers for all major Ujjain temples',
    ],
    excluded: [
      'Special Bhasma Aarti / VIP pass fees if opted individually',
      'Lunch and temple prasad offerings',
    ],
  },
  {
    id: 'kashmir',
    slug: 'kashmir',
    category: 'mountains',
    title: 'Kashmir Winter Vacation 2027',
    subtitle: 'Srinagar • Dal Lake • Gulmarg • Sonamarg',
    kicker: 'Girls & Couples • 4 Seats',
    duration: '7D / 6N',
    priceLabel: 'Deluxe / Premium',
    startingPrice: 14699,
    imageUrl: '/src/assets/images/kashmir_dal_lake_1797156028405.jpg',
    imageAlt: 'Shikara boats and cedar houseboats on Dal Lake with snowy mountains in Kashmir',
    boardingCities: ['Ambikapur', 'Bilaspur', 'Raipur'],
    nextBatchDate: '13 Jan – 19 Jan 2027',
    seatsNote: 'Only 4 seats remaining (Girls & Couples special)',
    whatsappPrefill: 'Hi Sunil Kumar, I want details for the Kashmir package',
    highlights: [
      'Traditional Dal Lake Shikara ride & 1 night Kashmiri Houseboat stay',
      'Gulmarg snow meadow excursion & Gondola cable car base',
      'Sonamarg Glacier valley & Pahalgam Lidder River drive',
      'Safe, vetted group atmosphere tailored for girls & couples',
    ],
    tiers: [
      {
        id: 'sleeper',
        name: 'Deluxe Package',
        price: 14699,
        summary: 'Sleeper train to Jammu + Tempo Traveller + 3-star Srinagar hotel & Dal Lake Houseboat.',
        perks: ['Train + Jammu–Srinagar transfers', '1N Houseboat + heated hotel rooms', 'Daily breakfast & Kashmiri dinner'],
      },
      {
        id: '3ac',
        name: 'Premium 3rd AC',
        price: 17299,
        summary: '3rd AC train travel + upgraded boutique houseboat + Complimentary 1-hr Shikara ride.',
        perks: ['Round-trip 3rd AC train tickets', '1-hr Sunset Shikara ride included', 'Gulmarg snow-chain jeep transfer'],
      },
      {
        id: 'luxury',
        name: 'Luxury Winter Escape',
        price: 20799,
        summary: '3rd AC train + Private Innova Crysta + 4-star heated luxury hotels in Srinagar & Pahalgam.',
        perks: ['Private cab throughout Kashmir', '4-star centrally heated stays', 'Wazwan welcome dinner'],
      },
    ],
    itinerary: [
      {
        day: 'Day 01 – 02',
        title: 'Train Journey to Jammu & Scenic Drive to Srinagar',
        description: 'Board from your home city toward Jammu Tawi. Drive through Chenani-Nashri tunnel into Srinagar by evening.',
      },
      {
        day: 'Day 03',
        title: 'Srinagar Mughal Gardens & Dal Lake Houseboat',
        description: 'Visit Nishat Bagh, Shalimar Bagh, and Hazratbal. Check into a traditional cedarwood Houseboat on Dal Lake with sunset Shikara ride.',
      },
      {
        day: 'Day 04',
        title: 'Gulmarg Winter Snowland',
        description: 'Day trip to Gulmarg snow meadows. Enjoy Gondola cable car rides, sledging, and hot kahwa amidst snow-draped pines.',
      },
      {
        day: 'Day 05',
        title: 'Sonamarg / Pahalgam Valley Excursion',
        description: 'Drive through saffron fields of Pampore and pine valleys of Pahalgam along the Lidder River.',
      },
      {
        day: 'Day 06 – 07',
        title: 'Return to Jammu & Homeward Train',
        description: 'Morning shopping for Pashmina & dry fruits in Lal Chowk before driving back to Jammu for the return train.',
      },
    ],
    included: [
      'Round-trip train tickets from Chhattisgarh to Jammu Tawi',
      '5 nights 3-star hotel + 1 night Dal Lake Houseboat stay',
      'All valley sightseeing transfers (Srinagar, Gulmarg, Pahalgam/Sonamarg)',
      'Daily breakfast & dinner with morning Kashmiri Kahwa',
      'Female-friendly group captain & 24/7 on-ground assistance',
    ],
    excluded: [
      'Gulmarg Gondola Phase 1 & 2 tickets',
      'Pony rides and snow gear rentals',
      'Personal shopping and lunches',
    ],
  },
  {
    id: 'goa',
    slug: 'goa',
    category: 'coastal',
    title: 'Goa Chalo Beach Getaway',
    subtitle: 'North & South Goa • Sunset Beaches • Station Pick-up',
    kicker: 'Coastal Escape',
    duration: '3N / 4D',
    priceLabel: 'All-inclusive',
    startingPrice: 15799,
    imageUrl: '/src/assets/images/goa_sunset_beach_1797156028147.jpg',
    imageAlt: 'Golden sunset over a palm-lined beach in Goa',
    boardingCities: ['Ambikapur', 'Bilaspur', 'Raipur'],
    nextBatchDate: '24 Jan – 29 Jan 2027',
    seatsNote: 'Poolside resort stays included',
    whatsappPrefill: 'Hi Sunil Kumar, I want details for the Goa package',
    highlights: [
      'Madgaon / Thivim station pick-up & drop included',
      'North Goa forts & beaches: Aguada, Baga, Calangute & Anjuna',
      'South Goa heritage: Basilica of Bom Jesus, Miramar & Colva sunset',
      '3 nights poolside beach resort with daily breakfast & dinner',
    ],
    tiers: [
      {
        id: 'sleeper',
        name: 'All-Inclusive Standard',
        price: 15799,
        summary: 'Round-trip train + station pick-up + 3-star poolside resort + North & South Goa sightseeing.',
        perks: ['Train + station pick-up & drop', '3N swimming pool resort', '2 full-day AC coach tours'],
      },
      {
        id: '3ac',
        name: '3rd AC Coastal',
        price: 18299,
        summary: '3rd AC train travel + boutique resort near Candolim + Mandovi Sunset River Cruise.',
        perks: ['Round-trip 3rd AC train', 'Mandovi Sunset Cruise pass', 'Daily breakfast & dinner'],
      },
      {
        id: 'luxury',
        name: 'Luxury Beach Resort',
        price: 22299,
        summary: '3rd AC train + private AC cab for all days + 4-star beachfront resort room.',
        perks: ['Private cab + station transfers', '4-star beachfront resort', 'Scooter/cab flexibility'],
      },
    ],
    itinerary: [
      {
        day: 'Day 01',
        title: 'Station Pick-up & Sunset Beach Walk',
        description: 'Warm welcome at Madgaon/Thivim railway station and transfer to your poolside North Goa resort. Evening walk along Candolim-Calangute coastline.',
      },
      {
        day: 'Day 02',
        title: 'North Goa Forts & Coastline',
        description: 'Explore Fort Aguada lighthouse views, Sinquerim, Baga, Anjuna cliff cafés, and Vagator sunset point.',
      },
      {
        day: 'Day 03',
        title: 'Old Goa Churches & South Goa Calm',
        description: 'Visit UNESCO-listed Basilica of Bom Jesus, Se Cathedral, Dona Paula jetty, Miramar, and Colva Beach.',
      },
      {
        day: 'Day 04',
        title: 'Leisure Morning & Departure Drop',
        description: 'Relax by the resort pool, shop for Goan cashews and spices, then board your return transfer to the station.',
      },
    ],
    included: [
      'Round-trip train travel + Goa railway station pick-up & drop',
      '3 nights stay in verified poolside beach resort',
      'North Goa & South Goa guided sightseeing by AC coach/cab',
      'Daily breakfast & dinner',
    ],
    excluded: [
      'Water sports (parasailing, jet ski, banana ride)',
      'Beach shack lunches and personal rentals',
    ],
  },
];

export function buildWhatsAppLink(message: string): string {
  return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
