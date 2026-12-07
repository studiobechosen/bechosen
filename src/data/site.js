export const site = {
  name: 'BeChosen Studio',
  domain: 'bechosen.studio',
  url: 'https://bechosen.studio',
  phone: '07862 600769',
  phoneHref: 'tel:+447862600769',
  whatsapp: 'https://wa.me/447862600769?text=Hi%20BeChosen%2C%20I%27d%20like%20to%20talk%20about%20a%20project.',
  email: 'hello@bechosen.studio',
  supabaseUrl: 'https://azxmdlumpvicjfqcyofd.supabase.co',
  supabaseKey: 'sb_publishable_rFf91N10cRuN7eBpnvagQw_s6HrYOPy',
};

export const nav = [
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/work' },
  { label: 'Startups', href: '/startups' },
  { label: 'Studio', href: '/studio' },
  { label: 'Packages', href: '/packages' },
];

export const services = [
  {
    slug: 'social-media', no: '01', name: 'Social Media Content',
    line: 'Reels, posts and carousels that stop the thumb.',
    points: ['Reels & carousels', 'Monthly content plan', 'Posting done for you'],
    img: '/img/phone-reel.webp', icon: '/icons/phone-reel.webp', colour: 'sun', from: '£100/mo',
  },
  {
    slug: 'websites', no: '02', name: 'Websites',
    line: 'Websites that bring enquiries, not just compliments.',
    points: ['Mobile-first design', 'Fast & SEO-ready', 'Enquiry forms'],
    img: '/img/browser.webp', icon: '/icons/browser.webp', colour: 'sky', from: '£300',
  },
  {
    slug: 'web-apps', no: '03', name: 'AI Web Apps',
    line: 'Custom apps and dashboards that give you hours back.',
    points: ['Bookings & dashboards', 'AI chat tools', 'Built around you'],
    img: '/img/dashboard.webp', icon: '/icons/dashboard.webp', colour: 'mint', from: '£300',
  },
  {
    slug: 'branding', no: '04', name: 'Graphics & Branding',
    line: 'A brand people remember after one look.',
    points: ['Logo & colours', 'Brand kit', 'Print & social graphics'],
    img: '/img/pencil-star.webp', icon: '/icons/brandkit.webp', colour: 'lilac', from: 'Quote',
  },
];

export const projects = [
  {
    slug: 'vaerlo', name: 'VAERLO', url: 'https://vaerlo.co.uk/', type: 'Website', year: '2026',
    industry: 'Estate agency', place: 'Liverpool & Wirral',
    line: 'An estate agency that looks as premium as the homes it sells.',
    problem: 'A growing estate agency needed a home online that felt as trusted as a high-street name, with live property listings buyers could browse on their phones.',
    did: ['Premium brand-led website', 'Live property listings and search', 'Valuation and viewing enquiry forms', 'Mobile-first layouts for buyers on the go'],
    colour: 'lilac',
  },
  {
    slug: 'sahiya-slays', name: 'Sahiya Slays', url: 'http://sahiyaslays.com/', type: 'Web app', year: '2026',
    industry: 'Hair, beauty & nails salon', place: 'Bow, London',
    line: 'Book, shop and pay in one place. The phone can finally rest.',
    problem: 'A busy salon was taking bookings by DM and phone, and losing time every day keeping track of appointments and products.',
    did: ['Online booking system', 'Product shop', 'Admin dashboard for bookings and orders', 'Brand-matched design'],
    colour: 'coral',
  },
  {
    slug: 'pereira-rosh', name: 'Pereira & Rosh', url: 'https://pereiraroshprotection.co.uk/', type: 'Website', year: '2026',
    industry: 'Security & facilities', place: 'Feltham, West London',
    line: 'A security company that now looks as solid as its guards.',
    problem: 'A security firm bidding for bigger contracts needed a website that matched the professionalism of its team.',
    did: ['Corporate website', 'Service pages for each security offer', 'Quote request flow', 'Linked sister-brand sites'],
    colour: 'sky',
  },
  {
    slug: 'samar-omri', name: 'Samar Omri', url: 'https://www.samaromri.co.uk/', type: 'E-commerce', year: '2026',
    industry: 'Oud & musk perfume', place: 'UK',
    line: 'Luxury scent, now with a luxury store to match.',
    problem: 'A perfume brand needed an online shop that felt rich and calm, so the product could sell itself.',
    did: ['E-commerce store', 'Product photography layouts', 'Rebrand from body care to fragrance', 'Mobile checkout'],
    colour: 'sun',
  },
  {
    slug: 'occasion-songs', name: 'Occasion Songs', url: 'https://occasionsongs.com/', type: 'Web app', year: '2026',
    industry: 'Custom songs', place: 'UK',
    line: 'Order a personal song for someone you love in a few taps.',
    problem: 'A custom song business needed a simple way for anyone, any age, to order and pay online.',
    did: ['Step-by-step order flow', 'Stripe payments', 'Ambassador programme page', 'Business email setup'],
    colour: 'mint',
  },
  {
    slug: 'a-to-z-roofing', name: 'A to Z Roofing', url: 'https://atozroofingandbuilding.co.uk/', type: 'Website', year: '2026',
    industry: 'Roofing & building', place: 'London',
    line: 'A roofer’s website built to get the phone ringing.',
    problem: 'A trusted local roofer was invisible online and losing jobs to firms with better-looking websites.',
    did: ['Lead-focused website', 'Service and area pages for Google', 'Click-to-call everywhere', 'Project gallery'],
    colour: 'coral',
  },
  {
    slug: 'del-interiors', name: 'Del Interiors', url: 'https://delinteriors.co.uk/', type: 'Catalogue', year: '2026',
    industry: 'Furniture store', place: 'Walthamstow, London',
    line: 'A furniture showroom you can browse from the sofa.',
    problem: 'A busy furniture shop needed its beds, wardrobes and sofas online, so people could browse by room and call or WhatsApp before visiting.',
    did: ['Product catalogue by category', 'WhatsApp and call buttons', 'Showroom details and map', 'SEO basics'],
    colour: 'lilac',
  },
];

export const industries = ['Law firms', 'Plumbing & heating', 'Construction', 'Estate agents', 'Dental', 'Beauty & salons', 'Security', 'E-commerce', 'Roofing', 'Startups'];
