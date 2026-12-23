# Story books: progress and review register

Part of [storybooks.md](../storybooks.md). This is the one place to see every book: what is on the site, what is
waiting for review, and what was turned down. Every agent working on story books reads it first and updates it in
the same change as any book work. Last updated: 2026-12-22.

## 1. Where the module stands

| Part | State |
|---|---|
| Shelf by class and category (`#/stories`) | Done |
| Reader: page turn with shadows and a recorded paper sound, one or two pages, zoom, full screen, paper tones, text size, contents, read aloud | Done |
| Marking tools: highlight, pen, shapes, text box, comments with replies, stickers, eraser, undo and redo | Done |
| Notes synced to the account; My reading with a notebook (`#/stories/mine`) | Done (the owner publishes the Firestore rules) |
| Book pipeline: `npm run story:build`, `npm run story:check`, sources Wikisource, eBanglaLibrary, Internet Archive, StoryWeaver, links | Done |
| Shelf | Shows live books only; open-book mark = read here, white website mark = opens eBanglaLibrary; a key above each shelf |
| Books | 41 live (Pre-School 5, Class 1 5, Class 2 7, Class 3 2, Class 4 1, Class 5 21): 31 copied in, 10 link covers |
| Reading progress, questions, achievements (phase 5) | Not started |
| Reading in the rating (phase 7) | Not started |

## 2. How a book gets onto the site

Books are sensitive: **no book is built until the owner approves it.** A small, carefully chosen shelf is better
than a big one.

1. **Propose**: add a row to section 4 with status `Proposed`: title, author, source URL, class, category.
2. **Review**: read the whole text (or, for a link book, the chapter list and a good sample) against the checklist
   in section 3. Write the findings in the row, set status `Reviewed: recommend` or `Reviewed: do not recommend`,
   with your name and the date.
3. **Owner decides**: the owner sets `Approved` or `Rejected` (and may add a note).
4. **Build**: only `Approved` books get a `books/stories/<id>/book.json`; run `npm run story:build -- --only=<id>` and
   `npm run story:check`, read it in the reader at 390 and 1280 px, then move the row to section 5 as `Live`.
5. **Remove**: a live book the owner turns down is deleted (`books/stories/<id>/`, its built files and its row moves
   to section 6 with the reason).

## 3. Review checklist

- **Rights**: author (and illustrator, translator) death year with a source; `public-domain` only for deaths in
  1965 or earlier; otherwise `link` (or `ia-embed` for Internet Archive). Never: Humayun Ahmed, Rabindranath Tagore
  (too hard for primary), Masud Rana or other adult or horror titles.
- **Age**: fits a child of the class (Pre-School is 4 to 5 years, Class 5 is 10 to 11). Note any of these, with
  how strong they are: violence or killing, death of a parent or child, suicide (even mentioned), alcohol, drugs or
  smoking, romance, fear (ghosts, monsters, cruelty), cruelty to animals or hunting, caning or harsh punishment,
  religion or communal tension, caste or class insults, rude words.
- **Language**: everyday Bangla the class can read; formal (sadhu) Bangla or very literary words count against it.
- **Length**: words and pages after the build; very long books need a strong reason.
- **Text quality**: no ads, buttons, page numbers, missing or repeated chapters; chapters show in Contents.
- **Source**: a reliable copy; the page shows the whole book.

A quick first pass that finds passages to read (it does not replace reading):
`grep -n "খুন\|মেরে ফেল\|আত্মহত্যা\|মদ খ\|মাতাল\|গাঁজা\|আফিম\|সিগারেট\|বন্দুক\|প্রেমে পড়" books/stories/<id>/text.md`

## 4. Proposed and under review

| Class | Proposed id | Book | Author | Rights | Status | Review notes | Reviewer, date |
|---|---|---|---|---|---|---|---|
| 5 | `c5-amar-boka-shoishob` | আমার বোকা শৈশব ([eBanglaLibrary](https://www.ebanglalibrary.com/books/%e0%a6%86%e0%a6%ae%e0%a6%be%e0%a6%b0-%e0%a6%ac%e0%a7%8b%e0%a6%95%e0%a6%be-%e0%a6%b6%e0%a7%88%e0%a6%b6%e0%a6%ac-%e0%a6%86%e0%a6%ac%e0%a6%a6%e0%a7%81%e0%a6%b2%e0%a7%8d%e0%a6%b2%e0%a6%be%e0%a6%b9/)) | আবদুল্লাহ আবু সায়ীদ (living; Somoy Prokashon 2010) | link | Reviewed: do not recommend for primary | Childhood memoir the author rewrote for young readers, 7 chapters, about 36,600 words. Beautiful but heavy for Class 5: the story of a maid strangling a little girl for her jewellery and the author hearing her scream for years; his mother hitting her own forehead with a grinding stone until it bleeds, then her death; a friend dying of cholera; village clan fights where people are killed and watched; his father's death; a teacher's brutal caning; Partition and Hindu families leaving. Very literary words (মৃত্যুবেদনাদীর্ণ, অনির্বচনীয়). Better for secondary school or grown-ups. | lead, 2026-12-22 |

## 5. Live books

"Checked" means the lead read the flagged passages and skimmed the text after the build, not a full read.
`Flagged` books stay live until the owner decides.

| Class | Id | Book | Author | Rights | Site | Review | Notes |
|---|---|---|---|---|---|---|---|
| Pre-School | `c0-hasi-khushi` | হাসিখুশি | যোগীন্দ্রনাথ সরকার | public-domain | Live | Needs owner check | Scan of a later reprint; the illustrator is not named. Confirm the pictures are the old public-domain ones. |
| Pre-School | `folk-boka-kumir` | বোকা কুমিরের কথা | উপেন্দ্রকিশোর রায়চৌধুরী | public-domain | Live | Checked | Short folk tale, gentle. |
| Pre-School | `aesop-lion-mouse` | সিংহ আর ইঁদুর | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| Pre-School | `aesop-hare-tortoise` | খরগোশ আর কচ্ছপ | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| Pre-School | `aesop-thirsty-crow` | তৃষ্ণার্ত কাক | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| 1 | `folk-tuntuni-biral` | টুনটুনি আর বিড়ালের কথা | উপেন্দ্রকিশোর রায়চৌধুরী | public-domain | Live | Checked | Folk tale, gentle. |
| 1 | `folk-tuntuni-napit` | টুনটুনি আর নাপিতের কথা | উপেন্দ্রকিশোর রায়চৌধুরী | public-domain | Live | Checked | Folk tale; printed-page captions removed. |
| 1 | `aesop-fox-grapes` | শিয়াল আর আঙুর | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| 1 | `c1-aesop-pipre-ghasforing` | পিঁপড়ে আর ঘাসফড়িং | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. Gentler ending: the ants share and the grasshopper promises to work. |
| 1 | `c1-aesop-pipre-ghughu` | পিঁপড়ে আর ঘুঘু | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| 2 | `c2-abol-tabol` | আবোল তাবোল | সুকুমার রায় | public-domain | Live | Checked | Eleven nonsense poems chosen for young readers. |
| 2 | `c2-kathamalar-galpa` | কথামালার গল্প | অশোক কুমার (ন্যাশনাল বুক ট্রাস্ট) | ia-embed | Live | Checked | Internet Archive viewer (NBT book); not copied. |
| 2 | `fun-tuntuni-raja` | টুনটুনি আর রাজার কথা | উপেন্দ্রকিশোর রায়চৌধুরী | public-domain | Live | Checked | Funny folk tale. |
| 2 | `c2-aesop-shiyal-sharos` | শিয়াল আর সারস | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| 2 | `c2-aesop-kak-shiyal` | কাক আর শিয়াল | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| 2 | `c2-aesop-shohor-gram-idur` | শহরের ইঁদুর আর গ্রামের ইঁদুর | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| 2 | `c2-aesop-hawa-surjo` | উত্তুরে হাওয়া আর সূর্য | ঈশপ, সহজ বাংলায় খেলাঘর | own | Live | Checked | Retold in simple Bangla for the site (owner asked for Aesop, 2026-12-22); one Milo Winter picture (1919, public domain), a moral at the end. Lead wrote it, owner to read. |
| 3 | `fun-pagla-dashu` | পাগলা দাশু | সুকুমার রায় | public-domain | Live | Checked | School story; "লাশ" appears only as a joke word. |
| 3 | `c3-thakurmar-jhuli` | ঠাকুরমার ঝুলি | দক্ষিণারঞ্জন মিত্র মজুমদার (died 1957) | public-domain | Live | Flagged: owner to decide | All 18 tales from eBanglaLibrary, 1907 cover from Commons; 25,100 words, old formal Bangla. Classic but harsh in places: babies buried in an ash heap and set adrift (সাত ভাই চম্পা, কিরণমালা), queens buried alive (সাত ভাই চম্পা, কিরণমালা, কলাবতী), a river of blood and skulls and rakshasas' bones (ডালিম কুমার, সোনার কাঠি রূপার কাঠি), Sukhu swallowed by a python (সুখু আর দুখু). Lead can drop chosen tales if the owner wants. |
| 4 | `sf-sultanas-dream` | সুলতানার স্বপ্ন | বেগম রোকেয়া | public-domain | Live | Checked | English; feminist utopia, suitable. |
| 5 | `c5-amar-bondhu-rashed` | আমার বন্ধু রাশেদ | মুহম্মদ জাফর ইকবাল | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-badshahi-angti` | বাদশাহী আংটি | সত্যজিৎ রায় | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-boner-khobor` | বনের খবর | প্রমদারঞ্জন রায় | public-domain | Live | Flagged: owner to decide | Forest survey memoir (Burma, 1900s): much hunting with guns (181 mentions of বন্দুক), a drunk worker who dies, animal killings. Very long (43,900 words). |
| 5 | `c5-chander-pahar` | চাঁদের পাহাড় | বিভূতিভূষণ বন্দ্যোপাধ্যায় | public-domain | Live | Checked, owner to confirm | Classic adventure in Africa: dangers, animal attacks and deaths of adult characters, skeletons, guns. Long (27,600 words). Language a little formal. |
| 5 | `c5-dipu-number-two` | দীপু নাম্বার টু | মুহম্মদ জাফর ইকবাল | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-ghanada` | ঘনাদা সমগ্র ১ | প্রেমেন্দ্র মিত্র | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-gilfoy-samudra-jatra` | গিল্‌ফয় সাহেবের অদ্ভুত সমুদ্র-যাত্রা | উপেন্দ্রকিশোর রায়চৌধুরী | public-domain | Live | Checked | Short sea adventure; formal (sadhu) Bangla. |
| 5 | `c5-guptadhan` | গুপ্তধন | হেমেন্দ্রকুমার রায় | public-domain | Live | Checked | Short treasure mystery. |
| 5 | `c5-kartik-pujor-bhut` | কার্তিক পুজোর ভূত | হেমেন্দ্রকুমার রায় | public-domain | Live | Flagged: owner to decide | Comic ghost story, but the ghost is a man who died by taking opium and repeats it every year; opium and ganja shops mentioned (17). Suggest removing. |
| 5 | `c5-lalu` | লালু | শরৎচন্দ্র চট্টোপাধ্যায় | public-domain | Live | Checked | Funny boyhood pranks (a mock "নরবলি" prank, a fake ghost). |
| 5 | `c5-osombhober-deshe` | অসম্ভবের দেশে | হেমেন্দ্রকুমার রায় | public-domain | Live | Checked, owner to confirm | Fantasy adventure with guns and a monster; "গাঁজাখোর" used as an insult twice. |
| 5 | `c5-padipishir-barmibaksa` | পদিপিসীর বর্মিবাক্স | লীলা মজুমদার | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-private-detective` | প্রাইভেট ডিটেকটিভ | হেমেন্দ্রকুমার রায় | public-domain | Live | Checked, owner to confirm | Funny detective story; a character smokes (5 mentions). |
| 5 | `c5-professor-shonku` | প্রোফেসর শঙ্কু | সত্যজিৎ রায় | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-ramer-sumati` | রামের সুমতি | শরৎচন্দ্র চট্টোপাধ্যায় | public-domain | Live | Checked, owner to confirm | Family story of a naughty boy and his sister-in-law; quarrels, one threat line. Long (9,700 words). |
| 5 | `c5-shakuntala` | শকুন্তলা | অবনীন্দ্রনাথ ঠাকুর | public-domain | Live | Checked | Gentle retelling of the Shakuntala story. |
| 5 | `c5-sonar-anaras` | সোনার আনারস | হেমেন্দ্রকুমার রায় | public-domain | Live | Flagged: owner to decide | Jayanta-Manik detective novel: murder cases, a villain, characters smoke (15 mentions), "আত্মহত্যা" used figuratively, "পিশাচ" (8). Exciting, but darker than the rest. |
| 5 | `c5-sonar-kella` | সোনার কেল্লা | সত্যজিৎ রায় | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-sujan-harbola` | সুজন হরবোলা | সত্যজিৎ রায় | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-tenida` | টেনিদা সমগ্র | নারায়ণ গঙ্গোপাধ্যায় | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |
| 5 | `c5-tin-goyenda-1` | তিন গোয়েন্দা ভলিউম ১ | রকিব হাসান | link | Live | Not read: link | Copyrighted; only a cover that opens eBanglaLibrary. Content not hosted; title chosen as a well-known children's book. Owner to confirm. |

## 6. Removed or turned down

| Book | Author | Reason | Date |
|---|---|---|---|
| ছুটি, পোস্টমাস্টার, রাজর্ষি, সহজ পাঠ, কাবুলিওয়ালা | Rabindranath Tagore | Owner: his Bangla is too hard for primary school | 2026-12-22 |
| পুরাণের গল্প | Upendrakishore (CBT edition) | Owner asked to remove it | 2026-12-22 |
| কঙ্কাবতী | Trailokyanath Mukhopadhyay | Old formal Bangla, too hard for Class 5 | 2026-12-22 |
| ঠাকুরমার ঝুলি (Basak Book Store, Internet Archive) | modern retelling | Copyrighted modern retelling with new pictures (the original text is public domain and can be proposed) | 2026-12-22 |
| Masud Rana and Sheba horror titles | Sheba Prokashoni | Adult spy fiction and horror | 2026-12-22 |
| All books | Humayun Ahmed | Owner: left out completely | 2026-12-22 |

## 7. Next

- Owner: decide the three flagged Class 5 books (Kartik Pujor Bhut, Sonar Anaras, Boner Khobor), the flagged
  Thakurmar Jhuli tales and the Hasikhushi pictures; confirm the 10 link books; read the 10 Aesop retellings.
- Next class: Class 4 (only Sultana's Dream so far). Propose about 6 books in section 4, review them, wait for the
  owner, then build. Candidates to review: Sukumar Ray's short stories (Rachanabali 1), Upendrakishore's Galpamala,
  Abanindranath's Kshirer Putul, Leela Majumdar (link), Satyajit Ray's shorter stories (link).
- Then Class 3 (Thakurmar Jhuli is live; more folk tales and Sukumar Ray to review).
