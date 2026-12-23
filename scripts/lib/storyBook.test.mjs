import { describe, expect, it } from 'vitest'
import { checkBookJson, eblChapterTitle, eblSteps, eblText, eblTidy, countWords, paginate, parseStoryText, publicDomainYear, sourceOf, splitParagraph, tidyBlocks, wikisourceToText } from './storyBook.mjs'

const base = {
  id: 'c1-test-book',
  title: { bn: 'পরীক্ষা', en: 'Test' },
  author: { bn: 'লেখক', en: 'Writer' },
  authorDied: 1915,
  category: 'folk',
  classes: [1],
  lang: 'bn',
  motif: 'bird',
  level: 1,
  rights: 'public-domain',
  licence: 'Public domain',
  evidence: 'The writer died in 1915, long ago.',
  from: { kind: 'wikisource', lang: 'bn', page: 'বই/গল্প' },
}
const now = new Date('2026-12-22')

describe('rights rule', () => {
  it('public domain in Bangladesh means died 60 full years ago', () => {
    expect(publicDomainYear(now)).toBe(1965)
    expect(checkBookJson(base, { now })).toEqual([])
    expect(checkBookJson({ ...base, authorDied: 1976 }, { now }).join()).toMatch(/not yet public domain/)
    expect(checkBookJson({ ...base, authorDied: 'traditional' }, { now })).toEqual([])
  })
  it('a public-domain book needs the death years of its illustrator and translator too', () => {
    expect(checkBookJson({ ...base, illustrator: { bn: 'শিল্পী', en: 'Artist' } }, { now }).join()).toMatch(/illustratorDied/)
    expect(checkBookJson({ ...base, translator: { bn: 'অনুবাদক', en: 'Translator' }, translatorDied: 2012 }, { now }).join()).toMatch(/translatorDied: 2012/)
  })
  it('copyrighted books are only embedded or linked, never copied', () => {
    expect(checkBookJson({ ...base, rights: 'ia-embed' }, { now }).join()).toMatch(/from.kind must be ia-embed/)
    expect(checkBookJson({ ...base, rights: 'public-domain', from: { kind: 'ia-embed', id: 'x' } }, { now }).join()).toMatch(/cannot be ia-embed/)
    expect(checkBookJson({ ...base, rights: 'link', from: { kind: 'link', url: 'https://example.org/b' } }, { now })).toEqual([])
  })
  it('evidence and the licence line are required', () => {
    expect(checkBookJson({ ...base, evidence: '' }, { now }).join()).toMatch(/evidence/)
    expect(checkBookJson({ ...base, licence: '' }, { now }).join()).toMatch(/licence/)
  })
  it('names the source site', () => {
    expect(sourceOf(base).site).toBe('Bangla Wikisource')
    expect(sourceOf({ from: { kind: 'wikisource', page: ['বই/১', 'বই/২'] } }).url).toBe(`https://bn.wikisource.org/wiki/${encodeURI('বই')}`)
    expect(sourceOf({ from: { kind: 'ia', id: 'abc' } })).toEqual({ site: 'Internet Archive', url: 'https://archive.org/details/abc' })
  })
})

describe('text and pages', () => {
  it('counts words in Bangla and English', () => {
    expect(countWords('কুমির আর শিয়াল মিলে চাষ করতে গেল।')).toBe(7)
    expect(countWords('One — two, three!')).toBe(3)
  })
  it('reads headings, pictures with brackets in the name, page breaks and poems', () => {
    const blocks = parseStoryText('# শিরোনাম\n\n![](wikisource-file:বই_(page_98_crop).jpg)\n\nলাইন এক,\nলাইন দুই।\n\n---\n\nশেষ')
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'img', 'p', 'break', 'p'])
    expect(blocks[1].src).toBe('wikisource-file:বই_(page_98_crop).jpg')
    expect(blocks[2].text).toBe('লাইন এক,\nলাইন দুই।')
  })
  it('cuts long prose at sentence ends and poems between lines', () => {
    const prose = Array.from({ length: 10 }, (_, i) => `বাক্য নম্বর ${i} এখানে শেষ।`).join(' ')
    const parts = splitParagraph(prose, 12)
    expect(parts.length).toBeGreaterThan(1)
    for (const p of parts) expect(p.endsWith('।')).toBe(true)
    const poem = Array.from({ length: 12 }, (_, i) => `ছড়ার লাইন ${i},`).join('\n')
    for (const p of splitParagraph(poem, 9)) expect(p.split('\n').every((l) => /^ছড়ার লাইন \d+,$/.test(l))).toBe(true)
  })
  it('fills pages to the level budget, a picture leaves room for about half a page', () => {
    const para = (n) => Array.from({ length: n }, () => 'শব্দ').join(' ') + '।'
    const pages = paginate(parseStoryText(`${para(30)}\n\n${para(30)}\n\n![](a.jpg)\n\n${para(20)}\n\n# অধ্যায় ২\n\n${para(10)}`), 1)
    expect(pages.map((p) => [p.heading ?? '', p.img ?? '', p.words])).toEqual([
      ['', '', 60],
      ['', 'a.jpg', 20],
      ['অধ্যায় ২', '', 12],
    ])
  })
  it('drops the title and lines that repeat a heading', () => {
    const blocks = tidyBlocks(parseStoryText('পাগলা দাশু\n\nগল্প শুরু।\n\n# প্রথম পরিচ্ছেদ\n\nপ্রথম পরিচ্ছেদ\n\nপ্রথম পরিচ্ছেদ'), 'পাগলা দাশু')
    expect(blocks.map((b) => b.text)).toEqual(['গল্প শুরু।', 'প্রথম পরিচ্ছেদ'])
  })
})

describe('Wikisource pages', () => {
  it('keeps the story, its pictures and poem lines, and leaves out the header, page numbers and licence', () => {
    const html = `<div class="mw-parser-output"><div class="wikisource-header-template"><p>Header</p><img src="//x/120px-Author.gif" data-file-width="300"></div>
      <span class="pagenum ws-pagenum">৯৩</span><div class="wst-center"><p><b>গল্পের নাম</b></p></div>
      <p><span style="display:inline-block">&#160;</span>কুমির আর শিয়াল&nbsp;মিলে চাষ করতে গেল।</p>
      <p><span class="img-center"><a href="/wiki/File:X"><img src="//upload/thumb/a/ab/Book_(page_98_crop).jpg/400px-Book_(page_98_crop).jpg" data-file-width="900"></a></span></p>
      <div class="poem"><p>লাইন এক,<br>লাইন দুই।</p></div><style>.a{}</style>
      <div class="licenseContainer licenseBanner"><p>This work is in the public domain.</p></div></div>`
    expect(wikisourceToText(html)).toBe('# গল্পের নাম\n\nকুমির আর শিয়াল মিলে চাষ করতে গেল।\n\n![](wikisource-file:Book_(page_98_crop).jpg)\n\nলাইন এক,\nলাইন দুই।\n')
  })

  it('shows long dashes as short ones', () => {
    const blocks = parseStoryText('সে বলল\u2014চলো।')
    expect(JSON.stringify(blocks)).not.toContain('\u2014')
    expect(JSON.stringify(blocks)).toContain('\u2013')
  })

  it('drops references to pages of the printed book', () => {
    const text = JSON.stringify(parseStoryText('রাজা হো-হো করে হাসলেন। [ পৃষ্ঠা ৬\n\nThe end. [Page 12]\n\nবেগুন পাতায় বসে'))
    expect(text).not.toMatch(/পৃষ্ঠা|Page/)
    expect(text).toContain('পাতায়')
  })

  it('reads eBanglaLibrary chapter lists and text', () => {
    const book = '<a class="ld-item-name" href="https://www.ebanglalibrary.com/lessons/a/"><div class="ld-item-title">০১. বই – প্রথম পরিচ্ছেদ</div></a><a href="https://www.ebanglalibrary.com/lessons/b/">০২. বই – দ্বিতীয় পরিচ্ছেদ (শেষ)</a><a href="https://www.ebanglalibrary.com/lessons/a/">Next</a>'
    const steps = eblSteps(book)
    expect(steps.map((s) => eblChapterTitle(s.title, 'বই'))).toEqual(['প্রথম পরিচ্ছেদ', 'দ্বিতীয় পরিচ্ছেদ'])
    const page = '<div class="ld-tab-content ld-visible entry-content" id="x"><p>এক লাইন।<br /> দুই &amp; তিন।</p><div class="ebang-ad">বিজ্ঞাপন</div><button>Bookmark</button></div><div>পরের অংশ</div>'
    expect(eblText(page)).toBe('এক লাইন।\n\nদুই & তিন।')
    expect(eblText(page, { lines: true })).toBe('এক লাইন।\nদুই & তিন।')
  })

  it('turns contents lists and chapter numbers into chapters', () => {
    expect(eblTidy('সূচিপত্র\n\nপ্রথম পরিচ্ছেদ – অদ্ভুত জন্তু\n\nদ্বিতীয় পরিচ্ছেদ – পথে\n\nপ্রথম পরিচ্ছেদ – অদ্ভুত জন্তু\n\nগল্প শুরু।\n\nদ্বিতীয় পরিচ্ছেদ – পথে\n\nআরও।')).toBe('# অদ্ভুত জন্তু\n\nগল্প শুরু।\n\n# পথে\n\nআরও।')
    expect(eblTidy('এক\n\nরামলালের বয়স কম ছিল।\n\nদুই\n\nতারপর।')).toBe('# এক\n\nরামলালের বয়স কম ছিল।\n\n# দুই\n\nতারপর।')
    expect(eblTidy('১\n\nগল্প।\n\n২\n\nআরও।', { parts: 'break' })).toBe('---\n\nগল্প।\n\n---\n\nআরও।')
  })
})
