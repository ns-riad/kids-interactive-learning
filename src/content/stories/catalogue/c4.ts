/**
 * Class 4 wish list: books planned for this class's shelf, shown as "Coming soon" until built.
 * Owned by content stream c4 (docs/plans/storybooks.md, "Content workstreams"; progress in docs/plans/stories/c4.md).
 * A book listed here may also name higher classes. A built book needs no entry here: its own
 * books/<id>.meta.json puts it on the shelf, and replaces an entry here with the same id.
 */
import type { StoryBook } from '../types'
import { verne, doyle, tagore } from './authors'

export const wishlist: StoryBook[] = [
  { id: 'fan-oz', title: { bn: 'ওজের আশ্চর্য জাদুকর', en: 'The Wonderful Wizard of Oz' }, author: { bn: 'এল. ফ্র্যাংক বাউম', en: 'L. Frank Baum' }, category: 'fantasy', classes: [4], lang: 'en', motif: 'castle' },
  { id: 'adv-treasure-island', title: { bn: 'গুপ্তধনের দ্বীপ', en: 'Treasure Island' }, author: { bn: 'রবার্ট লুই স্টিভেনসন', en: 'Robert Louis Stevenson' }, category: 'adventure', classes: [4, 5], lang: 'en', motif: 'map' },
  { id: 'trv-eighty-days', title: { bn: 'আশি দিনে বিশ্বভ্রমণ', en: 'Around the World in Eighty Days' }, author: verne, category: 'travel', classes: [4, 5], lang: 'bn', motif: 'globe' },
  { id: 'trv-gulliver', title: { bn: 'গালিভারের ভ্রমণ', en: 'Gulliver’s Travels' }, author: { bn: 'জোনাথন সুইফট', en: 'Jonathan Swift' }, category: 'travel', classes: [4, 5], lang: 'en', motif: 'ship' },
  { id: 'mys-red-headed', title: { bn: 'লাল চুলের সংঘ', en: 'The Red-Headed League' }, author: doyle, category: 'mystery', classes: [4, 5], lang: 'en', motif: 'search' },
  { id: 'mys-blue-carbuncle', title: { bn: 'নীল রত্নের রহস্য', en: 'The Blue Carbuncle' }, author: doyle, category: 'mystery', classes: [4], lang: 'bn', motif: 'star' },
  { id: 'sf-sultanas-dream', title: { bn: 'সুলতানার স্বপ্ন', en: 'Sultana’s Dream' }, author: { bn: 'বেগম রোকেয়া', en: 'Begum Rokeya' }, category: 'scifi', classes: [4, 5], lang: 'bn', motif: 'rocket' },
  { id: 'sf-twenty-thousand', title: { bn: 'সাগরতলে বিশ হাজার লিগ', en: 'Twenty Thousand Leagues Under the Sea' }, author: verne, category: 'scifi', classes: [4, 5], lang: 'bn', motif: 'fish' },
  { id: 'bs-chhuti', title: { bn: 'ছুটি', en: 'Chhuti (The Holiday)' }, author: tagore, category: 'banglaStory', classes: [4], lang: 'bn', motif: 'house' },
  { id: 'bs-kabuliwala', title: { bn: 'কাবুলিওয়ালা', en: 'Kabuliwala' }, author: tagore, category: 'banglaStory', classes: [4], lang: 'bn', motif: 'map' },
  { id: 'bs-postmaster', title: { bn: 'পোস্টমাস্টার', en: 'The Postmaster' }, author: tagore, category: 'banglaStory', classes: [4], lang: 'bn', motif: 'feather' },
  { id: 'c4-sw-jadaver-bon', title: { bn: 'যাদবের বন', en: 'Jadav’s Forest' }, author: { bn: 'উৎপল চট্টোপাধ্যায়', en: 'Utpal Chattopadhyay' }, category: 'biography', classes: [4, 5], lang: 'bn', motif: 'tree', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/5276-jadaver-bon' }, rights: 'cc-by' },
  { id: 'c4-sw-grace', title: { bn: 'গ্রেস: বিজ্ঞান শিক্ষার জন্য এক ইঞ্জিনিয়ারের লড়াই', en: 'Grace: An Engineer’s Fight for Science Education' }, author: { bn: 'প্রিয়াঙ্কা সরকার', en: 'Priyanka Sarkar' }, category: 'biography', classes: [4, 5], lang: 'bn', motif: 'star', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/703245-grace-bijnansikshake-sobar-kache-pouche-dewar-jonye-ek-engineer-er-ladai' }, rights: 'cc-by' },
  { id: 'c4-sw-joler-jiboni', title: { bn: 'জলের জীবনী', en: 'The Life Story of Water' }, author: { bn: 'ধৃতি সুন্দর গুছাইত', en: 'Dhriti Sundar Guchait' }, category: 'nature', classes: [4, 5], lang: 'bn', motif: 'fish', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/41422-joler-jiboni' }, rights: 'cc-by' },
]
