/**
 * Class 5 wish list: books planned for this class's shelf, shown as "Coming soon" until built.
 * Owned by content stream c5 (docs/plans/storybooks.md, "Content workstreams"; progress in docs/plans/stories/c5.md).
 * A book listed here may also name higher classes. A built book needs no entry here: its own
 * books/<id>.meta.json puts it on the shelf, and replaces an entry here with the same id.
 */
import type { StoryBook } from '../types'
import { doyle, tagore, wilde, irving } from './authors'

export const wishlist: StoryBook[] = [
  { id: 'mys-speckled-band', title: { bn: 'ছোপ ছোপ ফিতে', en: 'The Speckled Band' }, author: doyle, category: 'mystery', classes: [5], lang: 'bn', motif: 'search' },
  { id: 'sf-time-machine', title: { bn: 'টাইম মেশিন', en: 'The Time Machine' }, author: { bn: 'এইচ. জি. ওয়েলস', en: 'H. G. Wells' }, category: 'scifi', classes: [5], lang: 'en', motif: 'rocket' },
  { id: 'gh-canterville', title: { bn: 'ক্যান্টারভিলের ভূত', en: 'The Canterville Ghost' }, author: wilde, category: 'ghost', classes: [5], lang: 'en', motif: 'ghost' },
  { id: 'gh-sleepy-hollow', title: { bn: 'স্লিপি হলোর কিংবদন্তি', en: 'The Legend of Sleepy Hollow' }, author: irving, category: 'ghost', classes: [5], lang: 'en', motif: 'moon' },
  { id: 'mag-rip-van-winkle', title: { bn: 'রিপ ভ্যান উইঙ্কল', en: 'Rip Van Winkle' }, author: irving, category: 'fantasy', classes: [5], lang: 'bn', motif: 'moon' },
  { id: 'mag-selfish-giant', title: { bn: 'স্বার্থপর দৈত্য', en: 'The Selfish Giant' }, author: wilde, category: 'fantasy', classes: [5], lang: 'bn', motif: 'tree' },
  { id: 'bn-ramer-sumati', title: { bn: 'রামের সুমতি', en: 'Ramer Sumati' }, author: { bn: 'শরৎচন্দ্র চট্টোপাধ্যায়', en: 'Sarat Chandra Chattopadhyay' }, category: 'banglaNovel', classes: [5], lang: 'bn', motif: 'book' },
  { id: 'bn-rajarshi', title: { bn: 'রাজর্ষি', en: 'Rajarshi' }, author: tagore, category: 'banglaNovel', classes: [5], lang: 'bn', motif: 'crown' },
  { id: 'c5-sw-agumbe-ajay', title: { bn: 'আগুম্বের অজয় আর সাপের সংকেত', en: 'Ajay of Agumbe and the Snake Signal' }, author: { bn: 'প্রিয়াঙ্কা সরকার', en: 'Priyanka Sarkar' }, category: 'nature', classes: [5], lang: 'bn', motif: 'map', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/696485-agumber-ajay-ar-saper-sanket' }, rights: 'cc-by' },
]
