import type { Bi } from '../../lib/types'

/**
 * Where a learner lives, chosen by a grown-up on the learner form (optional). Bangladesh is the
 * default country; a district is asked for only there. Stored as the ISO country code and the
 * district's English name, so the admin statistics group them the same in both languages.
 */

/** Countries offered on the form, Bangladesh first; anything else is "OTHER". */
export const countries: { code: string; name: Bi }[] = [
  { code: 'BD', name: { en: 'Bangladesh', bn: 'বাংলাদেশ' } },
  { code: 'IN', name: { en: 'India', bn: 'ভারত' } },
  { code: 'SA', name: { en: 'Saudi Arabia', bn: 'সৌদি আরব' } },
  { code: 'AE', name: { en: 'United Arab Emirates', bn: 'সংযুক্ত আরব আমিরাত' } },
  { code: 'QA', name: { en: 'Qatar', bn: 'কাতার' } },
  { code: 'KW', name: { en: 'Kuwait', bn: 'কুয়েত' } },
  { code: 'OM', name: { en: 'Oman', bn: 'ওমান' } },
  { code: 'MY', name: { en: 'Malaysia', bn: 'মালয়েশিয়া' } },
  { code: 'SG', name: { en: 'Singapore', bn: 'সিঙ্গাপুর' } },
  { code: 'JP', name: { en: 'Japan', bn: 'জাপান' } },
  { code: 'KR', name: { en: 'South Korea', bn: 'দক্ষিণ কোরিয়া' } },
  { code: 'GB', name: { en: 'United Kingdom', bn: 'যুক্তরাজ্য' } },
  { code: 'IT', name: { en: 'Italy', bn: 'ইতালি' } },
  { code: 'DE', name: { en: 'Germany', bn: 'জার্মানি' } },
  { code: 'US', name: { en: 'United States', bn: 'যুক্তরাষ্ট্র' } },
  { code: 'CA', name: { en: 'Canada', bn: 'কানাডা' } },
  { code: 'AU', name: { en: 'Australia', bn: 'অস্ট্রেলিয়া' } },
  { code: 'OTHER', name: { en: 'Another country', bn: 'অন্য দেশ' } },
]

export const DEFAULT_COUNTRY = 'BD'

/** The 64 districts of Bangladesh, by division. */
export const districtsByDivision: { division: Bi; districts: Bi[] }[] = [
  {
    division: { en: 'Barishal', bn: 'বরিশাল' },
    districts: [
      { en: 'Barguna', bn: 'বরগুনা' },
      { en: 'Barishal', bn: 'বরিশাল' },
      { en: 'Bhola', bn: 'ভোলা' },
      { en: 'Jhalokati', bn: 'ঝালকাঠি' },
      { en: 'Patuakhali', bn: 'পটুয়াখালী' },
      { en: 'Pirojpur', bn: 'পিরোজপুর' },
    ],
  },
  {
    division: { en: 'Chattogram', bn: 'চট্টগ্রাম' },
    districts: [
      { en: 'Bandarban', bn: 'বান্দরবান' },
      { en: 'Brahmanbaria', bn: 'ব্রাহ্মণবাড়িয়া' },
      { en: 'Chandpur', bn: 'চাঁদপুর' },
      { en: 'Chattogram', bn: 'চট্টগ্রাম' },
      { en: "Cox's Bazar", bn: 'কক্সবাজার' },
      { en: 'Cumilla', bn: 'কুমিল্লা' },
      { en: 'Feni', bn: 'ফেনী' },
      { en: 'Khagrachhari', bn: 'খাগড়াছড়ি' },
      { en: 'Lakshmipur', bn: 'লক্ষ্মীপুর' },
      { en: 'Noakhali', bn: 'নোয়াখালী' },
      { en: 'Rangamati', bn: 'রাঙ্গামাটি' },
    ],
  },
  {
    division: { en: 'Dhaka', bn: 'ঢাকা' },
    districts: [
      { en: 'Dhaka', bn: 'ঢাকা' },
      { en: 'Faridpur', bn: 'ফরিদপুর' },
      { en: 'Gazipur', bn: 'গাজীপুর' },
      { en: 'Gopalganj', bn: 'গোপালগঞ্জ' },
      { en: 'Kishoreganj', bn: 'কিশোরগঞ্জ' },
      { en: 'Madaripur', bn: 'মাদারীপুর' },
      { en: 'Manikganj', bn: 'মানিকগঞ্জ' },
      { en: 'Munshiganj', bn: 'মুন্সিগঞ্জ' },
      { en: 'Narayanganj', bn: 'নারায়ণগঞ্জ' },
      { en: 'Narsingdi', bn: 'নরসিংদী' },
      { en: 'Rajbari', bn: 'রাজবাড়ী' },
      { en: 'Shariatpur', bn: 'শরীয়তপুর' },
      { en: 'Tangail', bn: 'টাঙ্গাইল' },
    ],
  },
  {
    division: { en: 'Khulna', bn: 'খুলনা' },
    districts: [
      { en: 'Bagerhat', bn: 'বাগেরহাট' },
      { en: 'Chuadanga', bn: 'চুয়াডাঙ্গা' },
      { en: 'Jashore', bn: 'যশোর' },
      { en: 'Jhenaidah', bn: 'ঝিনাইদহ' },
      { en: 'Khulna', bn: 'খুলনা' },
      { en: 'Kushtia', bn: 'কুষ্টিয়া' },
      { en: 'Magura', bn: 'মাগুরা' },
      { en: 'Meherpur', bn: 'মেহেরপুর' },
      { en: 'Narail', bn: 'নড়াইল' },
      { en: 'Satkhira', bn: 'সাতক্ষীরা' },
    ],
  },
  {
    division: { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
    districts: [
      { en: 'Jamalpur', bn: 'জামালপুর' },
      { en: 'Mymensingh', bn: 'ময়মনসিংহ' },
      { en: 'Netrokona', bn: 'নেত্রকোনা' },
      { en: 'Sherpur', bn: 'শেরপুর' },
    ],
  },
  {
    division: { en: 'Rajshahi', bn: 'রাজশাহী' },
    districts: [
      { en: 'Bogura', bn: 'বগুড়া' },
      { en: 'Chapainawabganj', bn: 'চাঁপাইনবাবগঞ্জ' },
      { en: 'Joypurhat', bn: 'জয়পুরহাট' },
      { en: 'Naogaon', bn: 'নওগাঁ' },
      { en: 'Natore', bn: 'নাটোর' },
      { en: 'Pabna', bn: 'পাবনা' },
      { en: 'Rajshahi', bn: 'রাজশাহী' },
      { en: 'Sirajganj', bn: 'সিরাজগঞ্জ' },
    ],
  },
  {
    division: { en: 'Rangpur', bn: 'রংপুর' },
    districts: [
      { en: 'Dinajpur', bn: 'দিনাজপুর' },
      { en: 'Gaibandha', bn: 'গাইবান্ধা' },
      { en: 'Kurigram', bn: 'কুড়িগ্রাম' },
      { en: 'Lalmonirhat', bn: 'লালমনিরহাট' },
      { en: 'Nilphamari', bn: 'নীলফামারী' },
      { en: 'Panchagarh', bn: 'পঞ্চগড়' },
      { en: 'Rangpur', bn: 'রংপুর' },
      { en: 'Thakurgaon', bn: 'ঠাকুরগাঁও' },
    ],
  },
  {
    division: { en: 'Sylhet', bn: 'সিলেট' },
    districts: [
      { en: 'Habiganj', bn: 'হবিগঞ্জ' },
      { en: 'Moulvibazar', bn: 'মৌলভীবাজার' },
      { en: 'Sunamganj', bn: 'সুনামগঞ্জ' },
      { en: 'Sylhet', bn: 'সিলেট' },
    ],
  },
]

export const districts: Bi[] = districtsByDivision.flatMap((d) => d.districts)

/**
 * Ages offered on the form, 1 to 18: Pre-School starts at 1, and older learners (a late start, a revision, an
 * older brother or sister) are welcome too. 18 is also the limit the registry rules and the backup import accept.
 */
export const ages = Array.from({ length: 18 }, (_, i) => i + 1)
