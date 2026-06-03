/**
 * NEXUS Gaming — Database Seeder
 * Run: npm run seed
 * Seeds admin + 50 gaming products
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User    = require('../models/User');
const Product = require('../models/Product');
const { Order, Cart } = require('../models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexus_gaming';

// ── Product Data ─────────────────────────────────────────────────
const products = [
  // ── Laptops ────────────────────────────────────────────────────
  { name:'ASUS ROG Strix G16 (2024) RTX 4080', description:'Intel Core i9-14900HX, 32GB DDR5, 2TB SSD, 16" QHD+ 240Hz OLED, RTX 4080 16GB, MUX Switch, per-key RGB.', price:189999, discountPrice:169999, category:'Laptops', brand:'ASUS', stock:25, badge:'HOT', featured:true, ratings:4.9, numReviews:1243, images:[{url:'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&q=80',public_id:'rog1'}], tags:['gaming','asus','rog','rtx4080'] },
  { name:'Alienware m18 R2 Gaming Laptop', description:'Intel Core i9-14900HX, 64GB DDR5, 4TB SSD, 18" QHD+ 165Hz, RTX 4090 16GB, Cherry MX keycaps, 5-zone RGB.', price:299999, discountPrice:269999, category:'Laptops', brand:'Alienware', stock:12, badge:'NEW', featured:true, ratings:4.8, numReviews:678, images:[{url:'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80',public_id:'aw1'}], tags:['alienware','gaming','rtx4090'] },
  { name:'MSI Titan GT77 HX 4K', description:'Intel Core i9-13980HX, 128GB DDR5, RTX 4090, 17.3" 4K OLED 144Hz, Mechanical per-key RGB keyboard.', price:349999, discountPrice:319999, category:'Laptops', brand:'MSI', stock:8, badge:'HOT', featured:true, ratings:4.9, numReviews:345, images:[{url:'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&q=80',public_id:'msi1'}], tags:['msi','titan','4k','gaming'] },
  { name:'Razer Blade 16 RTX 4090', description:'Intel Core i9-14900HX, 32GB, 1TB SSD, 16" QHD+ 240Hz, RTX 4090, Razer Chroma RGB, CNC aluminium chassis.', price:279999, discountPrice:259999, category:'Laptops', brand:'Razer', stock:15, badge:'HOT', featured:true, ratings:4.8, numReviews:892, images:[{url:'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=500&q=80',public_id:'rz1'}], tags:['razer','blade','gaming'] },
  { name:'ASUS ROG Zephyrus G14 (2024)', description:'AMD Ryzen 9 8945HS, 32GB LPDDR5X, 1TB, 14" QHD+ 165Hz OLED, RTX 4070, AniMe Matrix LED. Ultra-portable powerhouse.', price:134999, discountPrice:119999, category:'Laptops', brand:'ASUS', stock:30, badge:'NEW', featured:false, ratings:4.7, numReviews:2134, images:[{url:'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&q=80',public_id:'rog2'}], tags:['asus','rog','amd','portable'] },
  { name:'Lenovo Legion Pro 7i Gen 9', description:'Intel Core i9-14900HX, 32GB DDR5, 1TB, 16" QHD+ 240Hz IPS, RTX 4080, Legion ColdFront 5.0 cooling.', price:159999, discountPrice:144999, category:'Laptops', brand:'Lenovo', stock:20, badge:'SALE', featured:false, ratings:4.7, numReviews:1567, images:[{url:'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80',public_id:'lnv1'}], tags:['lenovo','legion','gaming'] },
  { name:'HP OMEN 16 RTX 4070', description:'Intel Core i7-14700HX, 16GB DDR5, 1TB, 16.1" QHD 165Hz, RTX 4070, OMEN Tempest Cooling, 4-zone RGB keyboard.', price:119999, discountPrice:104999, category:'Laptops', brand:'HP', stock:35, badge:'SALE', featured:false, ratings:4.6, numReviews:987, images:[{url:'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&q=80',public_id:'hp1'}], tags:['hp','omen','gaming'] },
  { name:'Acer Predator Helios 18', description:'Intel Core i9-14900HX, 32GB DDR5, 2TB SSD, 18" QHD+ 250Hz, RTX 4090, PredatorSense, AeroBlade fans.', price:219999, discountPrice:199999, category:'Laptops', brand:'Acer', stock:18, badge:'HOT', featured:false, ratings:4.7, numReviews:654, images:[{url:'https://images.unsplash.com/photo-1593642634315-48f5414c3ad9?w=500&q=80',public_id:'acer1'}], tags:['acer','predator','helios'] },

  // ── Desktops ────────────────────────────────────────────────────
  { name:'Custom RGB Gaming PC — RTX 4090 Titan', description:'Intel Core i9-14900K, 64GB DDR5 6400MHz, RTX 4090 24GB, 4TB NVMe, 360mm AIO liquid cooler, full RGB build, Windows 11 Pro.', price:449999, discountPrice:399999, category:'Desktops', brand:'NEXUS Custom', stock:10, badge:'HOT', featured:true, ratings:5.0, numReviews:234, images:[{url:'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&q=80',public_id:'pc1'}], tags:['custom','rtx4090','rgb','gaming'] },
  { name:'Custom Mid-Range RGB Build — RTX 4070 Ti', description:'AMD Ryzen 9 7900X, 32GB DDR5, RTX 4070 Ti 12GB, 2TB NVMe, 240mm AIO, ARGB fans, White/Black build.', price:199999, discountPrice:179999, category:'Desktops', brand:'NEXUS Custom', stock:15, badge:'NEW', featured:true, ratings:4.9, numReviews:345, images:[{url:'https://images.unsplash.com/photo-1618520390547-37a7e0f64d91?w=500&q=80',public_id:'pc2'}], tags:['custom','rtx4070ti','amd','rgb'] },
  { name:'NZXT Starter Pro Gaming PC', description:'Intel Core i7-14700F, 32GB DDR5, RTX 4070 12GB, 1TB NVMe, H7 Elite Case, Kraken 360 AIO, RGB throughout.', price:149999, discountPrice:134999, category:'Desktops', brand:'NZXT', stock:20, badge:'SALE', featured:false, ratings:4.8, numReviews:567, images:[{url:'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&q=80',public_id:'nzxt1'}], tags:['nzxt','prebuilt','gaming'] },
  { name:'Budget Esports Gaming PC — RTX 4060', description:'Intel Core i5-14600K, 16GB DDR5, RTX 4060 8GB, 1TB NVMe, 240mm AIO, Perfect for 1080p/1440p esports gaming.', price:89999, discountPrice:79999, category:'Desktops', brand:'NEXUS Custom', stock:25, badge:'SALE', featured:false, ratings:4.7, numReviews:1234, images:[{url:'https://images.unsplash.com/photo-1618520390547-37a7e0f64d91?w=500&q=80',public_id:'pc3'}], tags:['budget','rtx4060','esports'] },

  // ── Monitors ────────────────────────────────────────────────────
  { name:'ASUS ROG Swift Pro PG248QP — 540Hz', description:'24.1" FHD, 540Hz, 0.2ms GtG, NVIDIA G-Sync, Fast IPS panel, ELMB-SYNC, designed for esports professionals.', price:89999, discountPrice:79999, category:'Monitors', brand:'ASUS', stock:20, badge:'HOT', featured:true, ratings:4.9, numReviews:2134, images:[{url:'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80',public_id:'mon1'}], tags:['monitor','540hz','esports','asus'] },
  { name:'Samsung Odyssey Neo G9 57" OLED', description:'57" DUHD 7680×2160, 240Hz OLED, 0.03ms, G-Sync + FreeSync, 1000R curve, Quantum Mini LED. The ultimate setup centerpiece.', price:199999, discountPrice:179999, category:'Monitors', brand:'Samsung', stock:8, badge:'NEW', featured:true, ratings:4.8, numReviews:456, images:[{url:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&q=80',public_id:'mon2'}], tags:['samsung','ultrawide','oled','curved'] },
  { name:'LG UltraGear 27GR95QE OLED', description:'27" QHD OLED, 240Hz, 0.03ms, G-Sync Compatible, HDR400 True Black, USB-C, stunning colour accuracy.', price:64999, discountPrice:56999, category:'Monitors', brand:'LG', stock:25, badge:'HOT', featured:true, ratings:4.8, numReviews:3421, images:[{url:'https://images.unsplash.com/photo-1547119957-637f8679db1e?w=500&q=80',public_id:'mon3'}], tags:['lg','oled','qhd','240hz'] },
  { name:'ASUS TUF Gaming VG32AQA1A 32"', description:'32" QHD VA, 170Hz, 1ms MPRT, FreeSync Premium, Shadow Boost, blue light filter. Great value 1440p gaming.', price:34999, discountPrice:29999, category:'Monitors', brand:'ASUS', stock:40, badge:'SALE', featured:false, ratings:4.6, numReviews:1876, images:[{url:'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80',public_id:'mon4'}], tags:['asus','tuf','1440p','gaming'] },
  { name:'BenQ MOBIUZ EX2710U 4K 144Hz', description:'27" 4K IPS, 144Hz, 1ms, HDR600, USB-C 90W, DCI-P3 98%, FreeSync Premium. Best 4K gaming monitor under ₹60,000.', price:59999, discountPrice:52999, category:'Monitors', brand:'BenQ', stock:18, badge:'SALE', featured:false, ratings:4.7, numReviews:987, images:[{url:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&q=80',public_id:'mon5'}], tags:['benq','4k','144hz','mobiuz'] },

  // ── Keyboards ───────────────────────────────────────────────────
  { name:'Razer BlackWidow V4 Pro 75% Wireless', description:'Yellow mechanical switches, 75% compact layout, tri-mode wireless (BT/2.4GHz/USB), per-key Chroma RGB, magnetic wrist rest.', price:19999, discountPrice:16999, category:'Keyboards', brand:'Razer', stock:45, badge:'HOT', featured:true, ratings:4.8, numReviews:4567, images:[{url:'https://images.unsplash.com/photo-1595044426077-d36d9236d54a?w=500&q=80',public_id:'kb1'}], tags:['razer','keyboard','wireless','rgb'] },
  { name:'Corsair K100 RGB Optical-Mechanical', description:'OPX optical switches, 44-zone RGB, Elgato Stream Deck integration, iCUE compatibility, PBT double-shot keycaps, aluminium frame.', price:17999, discountPrice:14999, category:'Keyboards', brand:'Corsair', stock:35, badge:'SALE', featured:false, ratings:4.8, numReviews:2341, images:[{url:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',public_id:'kb2'}], tags:['corsair','optical','rgb','gaming'] },
  { name:'SteelSeries Apex Pro TKL 2023', description:'OmniPoint 2.0 adjustable switches, OLED SmartDisplay, 8000Hz polling rate, TKL compact, per-key RGB, rapid trigger.', price:15999, discountPrice:13999, category:'Keyboards', brand:'SteelSeries', stock:40, badge:'NEW', featured:false, ratings:4.9, numReviews:3456, images:[{url:'https://images.unsplash.com/photo-1595044426077-d36d9236d54a?w=500&q=80',public_id:'kb3'}], tags:['steelseries','apex','adjustable','tkl'] },
  { name:'Logitech G915 TKL Lightspeed', description:'GL Tactile low-profile switches, LIGHTSPEED wireless, per-key RGB LIGHTSYNC, aircraft-grade aluminium, 40hr battery.', price:14999, discountPrice:12499, category:'Keyboards', brand:'Logitech', stock:50, badge:'SALE', featured:false, ratings:4.7, numReviews:5678, images:[{url:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',public_id:'kb4'}], tags:['logitech','wireless','low-profile','tkl'] },
  { name:'HyperX Alloy Origins 65 RGB', description:'HyperX Red linear switches, 65% compact layout, double-shot PBT keycaps, per-key RGB, detachable USB-C, steel frame.', price:7999, discountPrice:6499, category:'Keyboards', brand:'HyperX', stock:60, badge:'SALE', featured:false, ratings:4.6, numReviews:2134, images:[{url:'https://images.unsplash.com/photo-1595044426077-d36d9236d54a?w=500&q=80',public_id:'kb5'}], tags:['hyperx','65percent','compact','rgb'] },

  // ── Mice ───────────────────────────────────────────────────────
  { name:'Logitech G Pro X Superlight 2 DEX', description:'HERO 2 sensor, 44,000 DPI, 8000Hz, 60g ultralight, LIGHTSPEED wireless, 95hr battery, zero jitter. #1 esports mouse.', price:12999, discountPrice:10999, category:'Mice', brand:'Logitech', stock:65, badge:'HOT', featured:true, ratings:5.0, numReviews:8923, images:[{url:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80',public_id:'ms1'}], tags:['logitech','superlight','wireless','esports'] },
  { name:'Razer DeathAdder V3 Pro Wireless', description:'Focus Pro 30K sensor, 8000Hz HyperPolling, 63g, ergonomic design, 90hr battery, Razer Chroma RGB optional via dongle.', price:11999, discountPrice:9999, category:'Mice', brand:'Razer', stock:55, badge:'HOT', featured:true, ratings:4.9, numReviews:6789, images:[{url:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80',public_id:'ms2'}], tags:['razer','deathadder','wireless','ergo'] },
  { name:'SteelSeries Aerox 9 Wireless', description:'TrueMove Air sensor, 80hr battery, 9 programmable buttons for MMO/MOBA, 4000Hz wireless, super light 89g, AquaBarrier splash proof.', price:10999, discountPrice:8999, category:'Mice', brand:'SteelSeries', stock:40, badge:'NEW', featured:false, ratings:4.7, numReviews:3456, images:[{url:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80',public_id:'ms3'}], tags:['steelseries','aerox','wireless','mmo'] },
  { name:'Corsair M75 Air Wireless', description:'Marksman 26K DPI sensor, 75g, 100hr battery, SLIPSTREAM 2000Hz wireless, 6 buttons, flexible cable included for wired mode.', price:8999, discountPrice:7499, category:'Mice', brand:'Corsair', stock:50, badge:'SALE', featured:false, ratings:4.7, numReviews:2341, images:[{url:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80',public_id:'ms4'}], tags:['corsair','wireless','ultralight'] },
  { name:'Pulsar X2 V2 Wireless', description:'Pixart 3395 sensor, 26000 DPI, 53g, 70hr battery, 1000Hz polling, symmetrical shape, PTFE skates, 2 year warranty.', price:6999, discountPrice:5999, category:'Mice', brand:'Pulsar', stock:45, badge:'NEW', featured:false, ratings:4.8, numReviews:1876, images:[{url:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80',public_id:'ms5'}], tags:['pulsar','ultralight','wireless','symmetrical'] },

  // ── Headsets ────────────────────────────────────────────────────
  { name:'SteelSeries Arctis Nova Pro Wireless', description:'Dual wireless (2.4GHz + BT), dual-DAC, active noise cancellation, hot-swap battery system (infinite playtime), retractable ClearCast mic, premium sound.', price:24999, discountPrice:21999, category:'Headsets', brand:'SteelSeries', stock:30, badge:'HOT', featured:true, ratings:4.9, numReviews:2341, images:[{url:'https://images.unsplash.com/photo-1545127398-14699f92334b?w=500&q=80',public_id:'hs1'}], tags:['steelseries','arctis','anc','wireless'] },
  { name:'Razer Kraken V4 Pro Wireless', description:'50mm TriForce Titan drivers, LEAPFROG 2.4GHz wireless, THX Spatial Audio, noise-cancelling HyperClear mic, 50hr battery, Chroma RGB.', price:19999, discountPrice:16999, category:'Headsets', brand:'Razer', stock:35, badge:'NEW', featured:false, ratings:4.8, numReviews:1876, images:[{url:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',public_id:'hs2'}], tags:['razer','kraken','wireless','thx'] },
  { name:'HyperX Cloud Alpha S Wired', description:'Dual chamber 50mm drivers, 7.1 surround sound, removable noise-cancelling mic, braided cable, memory foam ear cushions, 300hr durability tested.', price:8999, discountPrice:7499, category:'Headsets', brand:'HyperX', stock:60, badge:'SALE', featured:false, ratings:4.7, numReviews:5678, images:[{url:'https://images.unsplash.com/photo-1545127398-14699f92334b?w=500&q=80',public_id:'hs3'}], tags:['hyperx','cloud','wired','surround'] },
  { name:'Logitech G935 7.1 Surround', description:'Pro-G 50mm graphite drivers, LIGHTSPEED wireless, DTS:X 2.0 surround, Blue VO!CE mic, LIGHTSYNC RGB, 12hr battery, USB dongle included.', price:11999, discountPrice:9999, category:'Headsets', brand:'Logitech', stock:40, badge:'SALE', featured:false, ratings:4.6, numReviews:3421, images:[{url:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80',public_id:'hs4'}], tags:['logitech','wireless','surround','rgb'] },

  // ── Controllers ─────────────────────────────────────────────────
  { name:'Xbox Elite Series 2 Controller', description:'Hair trigger locks, 40hr rechargeable battery, adjustable-tension thumbsticks, 4 paddles, 3 trigger sensitivity options, rubber wrap, Bluetooth.', price:14999, discountPrice:12999, category:'Controllers', brand:'Microsoft', stock:45, badge:'HOT', featured:true, ratings:4.8, numReviews:6789, images:[{url:'https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?w=500&q=80',public_id:'ctrl1'}], tags:['xbox','elite','controller','premium'] },
  { name:'PS5 DualSense Edge Wireless', description:'Remappable buttons & sticks, swappable stick caps, adjustable trigger travel, hair-trigger mode, built-in mic, adaptive triggers, haptics.', price:13999, discountPrice:11999, category:'Controllers', brand:'Sony', stock:40, badge:'NEW', featured:true, ratings:4.7, numReviews:4321, images:[{url:'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500&q=80',public_id:'ctrl2'}], tags:['ps5','dualsense','controller','haptics'] },
  { name:'Razer Wolverine V2 Chroma PC', description:'Mecha-tactile buttons, 6 remappable buttons, Chroma RGB underglow, interchangeable D-pad, wired USB-C, compatible Xbox + PC.', price:9999, discountPrice:8499, category:'Controllers', brand:'Razer', stock:35, badge:'SALE', featured:false, ratings:4.6, numReviews:2134, images:[{url:'https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?w=500&q=80',public_id:'ctrl3'}], tags:['razer','xbox','pc','controller'] },

  // ── Accessories ─────────────────────────────────────────────────
  { name:'Elgato Stream Deck XL', description:'32 LCD keys, multi-action macros, scene switching, plugin ecosystem, sits flat or angled, pairs with OBS/Streamlabs, aluminium stand.', price:15999, discountPrice:13499, category:'Accessories', brand:'Elgato', stock:30, badge:'HOT', featured:true, ratings:4.9, numReviews:3456, images:[{url:'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&q=80',public_id:'acc1'}], tags:['elgato','streamdeck','streaming'] },
  { name:'NZXT Kraken Z73 360mm RGB AIO', description:'360mm radiator, 3×120mm Aer RGB fans, LCD screen for GIFs/temps, infinite mirror ring, 3-year warranty, AMD+Intel compatible.', price:22999, discountPrice:19999, category:'PC Parts', brand:'NZXT', stock:25, badge:'HOT', featured:false, ratings:4.8, numReviews:2345, images:[{url:'https://images.unsplash.com/photo-1618520390547-37a7e0f64d91?w=500&q=80',public_id:'acc2'}], tags:['nzxt','aio','cooler','rgb'] },
  { name:'Corsair iCUE H150i Elite Capellix XT', description:'360mm AIO, 3×120mm QL RGB fans, 60 Capellix LEDs in pump head, iCUE software, 2400 RPM max fan speed, 5-year warranty.', price:19999, discountPrice:17499, category:'PC Parts', brand:'Corsair', stock:20, badge:'NEW', featured:false, ratings:4.8, numReviews:1876, images:[{url:'https://images.unsplash.com/photo-1618520390547-37a7e0f64d91?w=500&q=80',public_id:'acc3'}], tags:['corsair','aio','360mm','rgb'] },
  { name:'Razer Gigantus V2 XXL Mouse Pad', description:'915×457×4mm XXL size, micro-textured cloth surface, non-slip rubber base, stitched edges, perfect for low-sensitivity gaming setups.', price:2999, discountPrice:2299, category:'Accessories', brand:'Razer', stock:100, badge:'SALE', featured:false, ratings:4.7, numReviews:7823, images:[{url:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80',public_id:'acc4'}], tags:['razer','mousepad','xxl','desk'] },
  { name:'Elgato 4K60 Pro MK.2 Capture Card', description:'4K60 HDR10 capture, PCIe internal card, VRR support, instant gameview, multi-stream encoding, compatible with PS5/Xbox Series X.', price:24999, discountPrice:21999, category:'Accessories', brand:'Elgato', stock:15, badge:'NEW', featured:false, ratings:4.8, numReviews:1234, images:[{url:'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&q=80',public_id:'acc5'}], tags:['elgato','capture','4k','streaming'] },
  { name:'Corsair MM700 RGB Extended Mouse Pad', description:'930×400mm with 3-zone RGB lighting, USB passthrough, wireless charging zone (Qi), non-slip rubber base, braided USB cable.', price:5999, discountPrice:4999, category:'Accessories', brand:'Corsair', stock:45, badge:'HOT', featured:false, ratings:4.6, numReviews:2341, images:[{url:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80',public_id:'acc6'}], tags:['corsair','mousepad','rgb','wireless-charging'] },
  { name:'Blue Yeti X USB Microphone', description:'Four-pattern Blue VOICE DSP, high-res LED metering, built-in headphone amp, compatible with Blue Sherpa/Logitech G HUB. Studio quality for streaming.', price:13999, discountPrice:11999, category:'Accessories', brand:'Blue', stock:30, badge:'NEW', featured:false, ratings:4.8, numReviews:4567, images:[{url:'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&q=80',public_id:'acc7'}], tags:['blue','yeti','microphone','streaming','podcast'] },
  { name:'ASUS ROG RYUO III 360 ARGB AIO', description:'360mm, 3×120mm ROG fans, 3.5" LCD screen, ARGB pump cap, ROG Armoury Crate integration, AMD AM5 + Intel LGA1700 compatible.', price:24999, discountPrice:21499, category:'PC Parts', brand:'ASUS', stock:12, badge:'HOT', featured:false, ratings:4.9, numReviews:876, images:[{url:'https://images.unsplash.com/photo-1618520390547-37a7e0f64d91?w=500&q=80',public_id:'acc8'}], tags:['asus','rog','aio','360mm'] }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const shouldClear = process.argv.includes('--clear');

    // Clear collections
    await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);
    console.log('🗑  Cleared existing data');

    // Create admin
    const admin = await User.create({ name:'NEXUS Admin', email:'admin@nexusgg.com', password:'admin123', role:'admin', phone:'9999999999' });
    console.log('👤 Admin created → admin@nexusgg.com / admin123');

    // Create demo user
    await User.create({ name:'Demo Gamer', email:'demo@nexusgg.com', password:'nexus123', role:'user', phone:'8888888888' });
    console.log('👤 Demo user  → demo@nexusgg.com / nexus123');

    // Seed products
    const withSeller = products.map(p => ({ ...p, seller: admin._id }));
    await Product.insertMany(withSeller);
    console.log(`📦 Seeded ${products.length} gaming products`);

    console.log('\n' + '═'.repeat(50));
    console.log('✅ Database seeded successfully!');
    console.log('═'.repeat(50));
    console.log('Admin:    admin@nexusgg.com  / admin123');
    console.log('Demo:     demo@nexusgg.com   / nexus123');
    console.log('API:      https://nexus-gaming-api.railway.app/api/health');
    console.log('═'.repeat(50) + '\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
    process.exit(1);
  }
}

seed();
