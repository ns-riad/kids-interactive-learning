/**
 * Class Pre-School wish list: books planned for this class's shelf, shown as "Coming soon" until built.
 * Owned by content stream c0 (docs/plans/storybooks.md, "Content workstreams"; progress in docs/plans/stories/c0.md).
 * A book listed here may also name higher classes. A built book needs no entry here: its own
 * books/<id>.meta.json puts it on the shelf, and replaces an entry here with the same id.
 */
import type { StoryBook } from '../types'
import { aesop, tuntuni, folkTale } from './authors'

export const wishlist: StoryBook[] = [
  { id: 'aesop-lion-mouse', title: { bn: 'সিংহ আর ইঁদুর', en: 'The Lion and the Mouse' }, author: aesop, category: 'aesop', classes: [0, 1], lang: 'bn', motif: 'lion' },
  { id: 'aesop-hare-tortoise', title: { bn: 'খরগোশ আর কচ্ছপ', en: 'The Hare and the Tortoise' }, author: aesop, category: 'aesop', classes: [0, 1], lang: 'bn', motif: 'rabbit' },
  { id: 'aesop-thirsty-crow', title: { bn: 'তৃষ্ণার্ত কাক', en: 'The Crow and the Pitcher' }, author: aesop, category: 'aesop', classes: [0, 2], lang: 'bn', motif: 'bird' },
  { id: 'bed-chander-buri', title: { bn: 'চাঁদের বুড়ি', en: 'The Old Woman in the Moon' }, author: folkTale, category: 'bedtime', classes: [0, 1], lang: 'bn', motif: 'moon' },
  { id: 'bed-goldilocks', title: { bn: 'সোনালি চুলের মেয়ে আর তিন ভালুক', en: 'Goldilocks and the Three Bears' }, author: folkTale, category: 'bedtime', classes: [0, 1], lang: 'en', motif: 'house' },
  { id: 'bed-red-hen', title: { bn: 'ছোট্ট লাল মুরগি', en: 'The Little Red Hen' }, author: folkTale, category: 'bedtime', classes: [0], lang: 'en', motif: 'bird' },
  { id: 'folk-tuntuni-napit', title: { bn: 'টুনটুনি আর নাপিতের কথা', en: 'The Tailorbird and the Barber' }, author: tuntuni, category: 'folk', classes: [0, 1], lang: 'bn', motif: 'bird' },
  { id: 'folk-boka-kumir', title: { bn: 'বোকা কুমিরের কথা', en: 'The Foolish Crocodile' }, author: tuntuni, category: 'folk', classes: [0, 1, 2], lang: 'bn', motif: 'fish' },
  { id: 'c0-sw-ramdhonu', title: { bn: 'রামধনুর সাতটি রং', en: 'The Seven Colours of the Rainbow' }, author: { bn: 'অবন্তিকা ঘোষ', en: 'Abantika Ghosh' }, category: 'nature', classes: [0, 1], lang: 'bn', motif: 'sun', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/49063-ramdhonur-sathti-rong' }, rights: 'cc-by' },
  { id: 'c0-sw-tup-tap-tup', title: { bn: 'টুপ্ টাপ্ টুপ্', en: 'Drip Drop Drip' }, author: { bn: 'কণিকা বন্দ্যোপাধ্যায়', en: 'Kanika Bandopadhyay' }, category: 'nature', classes: [0, 1], lang: 'bn', motif: 'flower', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/17888-tup-tap-tup' }, rights: 'cc-by' },
  { id: 'c0-sw-chhotta-hati', title: { bn: 'ছোট হাতি জল খেতে শিখল', en: 'The Little Elephant Learns to Drink' }, author: { bn: 'প্রথম কনটেন্ট গ্রুপ', en: 'Pratham Content Group' }, category: 'values', classes: [0, 1], lang: 'bn', motif: 'lion', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/222545-chhotta-hati-jol-khete-shikhla' }, rights: 'cc-by' },
  { id: 'c0-sw-ektukhani-hashi', title: { bn: 'একটুখানি হাসি', en: 'A Little Smile' }, author: { bn: 'কণিকা বন্দ্যোপাধ্যায়', en: 'Kanika Bandopadhyay' }, category: 'values', classes: [0, 1, 2], lang: 'bn', motif: 'sun', source: { site: 'StoryWeaver', url: 'https://storyweaver.org.in/en/stories/6-ektukhani-hashi' }, rights: 'cc-by' },
]
