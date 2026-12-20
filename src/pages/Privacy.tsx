import { BarChart3, Cloud, HardDrive, Layers, Mail, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { useT } from '../i18n/useT'
import { developer } from '../content/site/releases'

function Part({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-[2rem] bg-white p-5 shadow">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold">
        {icon} {title}
      </h2>
      <div className="mt-2 flex flex-col gap-2 text-lg leading-relaxed text-ink/80">{children}</div>
    </section>
  )
}

/** A short privacy note for parents: what is kept, where, who sees it, and how to delete it. */
export function Privacy() {
  const { L } = useT()
  return (
    <Page title={L('গোপনীয়তার কথা', 'Privacy note')} backTo="/parents">
      <div className="grid gap-4 py-4 md:grid-cols-2">
        <p className="rounded-[2rem] bg-white/70 p-5 text-lg leading-relaxed shadow md:col-span-2">
          {L(
            'খেলাঘর বিনামূল্যে, বিজ্ঞাপন ছাড়া। শিশুদের কোনো অ্যাকাউন্ট লাগে না। কতজন শিশু শিখছে আর কোন পাঠ কাজে লাগছে তা বুঝে সাইটটি আরও ভালো করতে আমরা অল্প কিছু তথ্য রাখি। এখানে সহজ ভাষায় লেখা আছে কী রাখা হয়, কোথায় রাখা হয়, কে দেখে আর কীভাবে মোছা যায়।',
            'Khelaghor is free and has no adverts. Children never need an account. To see how many children learn here and which lessons help, and so make the site better, we keep a small set of details. Here is, in plain words, what is kept, where, who sees it and how to delete it.',
          )}
        </p>

        <Part icon={<UserRound className="text-grape" />} title={L('প্রতিটি শিশুর যা রাখা হয়', 'What we keep about each child')}>
          <p>
            {L(
              'একটি ডাকনাম, একটি ছবি (প্রাণী), একটি রং আর শ্রেণি। বড়রা চাইলে বয়স (বছরে), দেশ (শুরুতে বাংলাদেশ) আর জেলাও দিতে পারেন। প্রতিটি শিশু একটি শিক্ষার্থী কোড পায় (যেমন KG-7Q4M-2X)।',
              'A nickname, a picture (a cartoon animal), a colour and the class. A grown-up may also add the age (in years), the country (Bangladesh to start with) and the district. Each child gets a student code (such as KG-7Q4M-2X).',
            )}
          </p>
          <p>
            {L(
              'পুরো নাম, জন্মদিন, ঠিকানা, ফোন নম্বর, জিপিএস অবস্থান বা আইপি ঠিকানা কখনো চাওয়া বা রাখা হয় না। বড়রা চাইলে শিশুর প্রোফাইলে একটি ছবি দিতে পারেন (ঐচ্ছিক)। ছবিটি ছোট চৌকো আকারে শিক্ষার্থীর তথ্যের সাথে রাখা হয়: সাইন ইন করলে অ্যাকাউন্টে আর সাইটের শিক্ষার্থী তালিকায়, যাতে পরিচালক একই নামের দুজনকে আলাদা চিনতে পারেন। লিডারবোর্ডে বা অন্য কোনো শিক্ষার্থীকে ছবি কখনো দেখানো হয় না, আর শিক্ষার্থী মুছলে ছবিও মুছে যায়। অনুগ্রহ করে পুরো নাম লিখবেন না।',
              'We never ask for or keep a full name, birthday, address, phone number, GPS location or IP address. A grown-up may add a photo to a child’s profile (optional). It is kept as a small square with the learner’s details: in the account when signed in, and in the site’s learner list, so the site owner can tell two learners with the same name apart. It is never shown on leaderboards or to other learners, and it is deleted with the learner. Please do not type a full name.',
            )}
          </p>
        </Part>

        <Part icon={<BarChart3 className="text-tiger" />} title={L('সাইটের পরিসংখ্যান', 'Site statistics')}>
          <p>
            {L(
              'কোনো শিক্ষার্থী যোগ করলে, বদলালে, অগ্রগতি মুছলে বা শিক্ষার্থী মুছে ফেললে, ওপরের তথ্যগুলো আমাদের ডেটাবেসে (গুগলের ফায়ারবেস) পাঠানো হয়, সাইন ইন না করলেও। সঙ্গে যায় কখন হলো, এই ব্রাউজারের একটি নামহীন আইডি, ডিভাইসের ধরন (ফোন, ট্যাবলেট বা কম্পিউটার), অপারেটিং সিস্টেম, ভাষা আর সাইটের সংস্করণ।',
              'When a learner is added, changed, has their progress reset or is deleted, the details above are sent to our database (Google Firebase), even without signing in. With them go the time, an anonymous id for this browser, the kind of device (phone, tablet or computer), its operating system, the language and the site version.',
            )}
          </p>
          <p>
            {L(
              'প্রতিবার সাইটে এলে, কী করা হলো তার একটি ছোট হিসাবও পাঠানো হয়: কোন পাতা খোলা হলো, কোন পাঠ খোলা বা শেষ হলো, কুইজের প্রতিটি প্রশ্নের প্রথম উত্তর ঠিক না ভুল (আর ভুল হলে কোনটি বেছে নেওয়া হয়েছিল), সৃজনশীল জগতের কোন ধাপ খেলা হলো, প্রাক্‌-প্রাথমিকের খেলা আর লাইভ কুইজের ফল। এই হিসাব ৯০ দিন পর মুছে যায়; শুধু মোট সংখ্যাগুলো থাকে।',
              'Each visit also sends a short record of what was done: which pages were opened, which lessons were opened or finished, whether each quiz question was right or wrong on the first try (and which wrong answer was picked), which Creative zone levels were played, Pre-School games and live quiz results. This record is deleted after 90 days; only the totals are kept.',
            )}
          </p>
          <p>
            {L(
              'এই নিয়ম চালুর আগে থেকে যে শিক্ষার্থীরা এই ডিভাইসে আছে, তাদের এ পর্যন্ত অগ্রগতির (পয়েন্ট, পাঠ, কুইজের ফল, কোন প্রশ্নে ভুল হয়েছে, খেলার তারা) একটি সারাংশ একবার পাঠানো হয়।',
              'For learners already on this device before this started, a one-time summary of their progress so far (points, lessons, quiz results, which questions were missed, game stars) is sent once.',
            )}
          </p>
          <p>
            {L(
              'এই তথ্য শুধু সাইটের পরিচালক দেখেন, কতজন শিখছে আর কোন পাঠ বা প্রশ্ন কঠিন তা বুঝতে। অগ্রগতি মুছলেও কী কী বদলেছে তার হিসাব থেকে যায়। কোনো বিজ্ঞাপন নেই, আর তথ্য কারও কাছে বিক্রি বা দেওয়া হয় না।',
              'Only the site’s administrator sees this, to understand how many children learn here and which lessons or questions are hard. The record of changes stays even when progress is reset. There are no adverts, and nothing is sold or given to anyone.',
            )}
          </p>
          <p>
            {L(
              'লিডারবোর্ডে অন্য শিক্ষার্থীরা শুধু ডাকনাম, ছবি, শ্রেণি আর পয়েন্ট ও রেটিং দেখতে পায় (সব শিক্ষার্থী, দেশ বা জেলা অনুযায়ী)। লাইভ লিডারবোর্ডের জন্য শিক্ষার্থী খেলার সাথে সাথে এই ডিভাইস রেটিং, তারা, পয়েন্ট, পদক, কুইজ আর টানা দিনের সংখ্যা পাঠায়। বোর্ড ন্যায্য রাখতে প্রতি রাতে এগুলো শিক্ষার্থীর খেলার রেকর্ডের সাথে মিলিয়ে দেখা হয়; শুধু সাইটের পরিচালক ফল দেখেন। বয়স, জেলার নাম বা কোড দেখানো হয় না। বিশেষ কারণে অভিভাবক অভিভাবকের নিয়ন্ত্রণ থেকে নাম লুকানোর অনুরোধ পাঠাতে পারেন; সাইটের পরিচালক অনুমোদন দিলে পরের দিন থেকে নাম আর দেখা যায় না।',
              'On the leaderboards other learners see only the nickname, picture, class, points and rating (for everyone, a country or a district). For the live leaderboard, this device sends the rating and the numbers of stars, points, medals, quizzes and days in a row as the learner plays. To keep the board fair, these are checked every night against the learner’s recorded activity; only the site owner sees the result. Age, the district name and the code are not shown. For a special reason a grown-up can ask, in Parental control, for the name to be hidden; once the site owner approves, the name is gone from the next day on.',
            )}
          </p>
        </Part>

        <Part icon={<HardDrive className="text-sky" />} title={L('এই ডিভাইসে যা থাকে', 'What stays on this device')}>
          <p>
            {L(
              'তারা, পয়েন্ট, শেষ করা পাঠ, কুইজের ফল, কোন প্রশ্ন আবার আসবে, আঁকা ছবি আর সেটিংস এই ব্রাউজারেই থাকে। সাইন ইন না করলে শুধু ওপরের "সাইটের পরিসংখ্যান" অংশের তথ্য পাঠানো হয়।',
              'Stars, points, finished lessons, quiz results, which questions come back for review, drawings and settings stay in this browser. Without signing in, only the details under "Site statistics" above are sent.',
            )}
          </p>
          <p>
            {L(
              'কণ্ঠের জন্য ডিভাইসের নিজের কণ্ঠ বা আগে থেকে রেকর্ড করা অডিও ব্যবহার হয়। মাইক্রোফোন বা ক্যামেরা ব্যবহার হয় না।',
              'Voices come from the device’s own voice or from recordings made in advance. The microphone and camera are not used.',
            )}
          </p>
        </Part>

        <Part icon={<Cloud className="text-tiger" />} title={L('অ্যাকাউন্টে যা থাকে', 'What is kept in the account')}>
          <p>
            {L(
              'বাবা-মা বা শিক্ষক চাইলে সাইন ইন করতে পারেন (গুগল বা ইমেইল)। তখন শিশুর ডাকনাম, ছবি, অগ্রগতি আর আঁকা ছবি তাঁর অ্যাকাউন্টে (গুগলের ফায়ারবেস সার্ভারে) রাখা হয়, যাতে অন্য ডিভাইসেও মেলে। শিক্ষকের ক্লাস, পড়ানোর হিসাব আর শব্দ কার্ডও সেখানে থাকে।',
              'A parent or teacher may sign in (Google or email). Then the child’s nickname, picture, progress and drawings are kept in their account (on Google’s Firebase servers) so they appear on other devices too. A teacher’s classes, teaching log and word cards are kept there as well.',
            )}
          </p>
          <p>
            {L(
              'অ্যাকাউন্টে বড়দের নাম আর ইমেইল থাকে সাইন ইনের জন্য। কোনো বিজ্ঞাপন বা ট্র্যাকিং নেই, আর তথ্য কারও কাছে বিক্রি বা দেওয়া হয় না।',
              'The account holds the grown-up’s name and email for signing in. There is no advertising or tracking, and nothing is sold or given to anyone.',
            )}
          </p>
        </Part>

        <Part icon={<ShieldCheck className="text-leaf" />} title={L('কে দেখতে পায়', 'Who can see it')}>
          <p>
            {L(
              'শুধু শিশুর নিজের বড়রা, আর যে শিক্ষকের ক্লাস কোডে আপনি শিশুকে যুক্ত করেছেন তিনি। শিক্ষক অগ্রগতি দেখতে পারেন, কিন্তু শিশুকে মুছতে বা অন্য ক্লাসে নিতে পারেন না। ক্লাস ছাড়লে শিক্ষক আর দেখতে পান না।',
              'Only the child’s own grown-ups, and the teacher of any class you linked the child to with a class code. A teacher can see progress but cannot delete the child or move them to another class. After leaving a class, the teacher can no longer see it.',
            )}
          </p>
          <p>{L('সাইটের পরিচালক শিক্ষার্থীর তালিকা আর পরিসংখ্যান দেখতে পান।', 'The site’s administrator can see the list of learners and the statistics.')}</p>
          <p className="flex gap-2">
            <Layers size={22} className="mt-1 shrink-0 text-grape" />
            <span>
              {L(
                'শিক্ষক বা বাবা-মা কোনো পাঠে নিজের শব্দ কার্ড যোগ করলে, সেই শিশুর সাথে যুক্ত বড়রাই শুধু কার্ডগুলো দেখতে পান। কার্ডে শিশুর কোনো তথ্য থাকে না।',
                'When a teacher or parent adds their own word cards to a lesson, only the grown-ups linked to the same child can see them. Cards hold no information about children.',
              )}
            </span>
          </p>
        </Part>

        <Part icon={<Trash2 className="text-berry" />} title={L('কীভাবে মুছবেন', 'How to delete')}>
          <ul className="flex list-disc flex-col gap-2 pl-6">
            <li>
              {L(
                '"বড়দের জন্য" পাতায় "অগ্রগতি মুছুন" চাপলে শিশুর তারা ও অগ্রগতি মুছে যায় (সাইন ইন থাকলে অ্যাকাউন্ট থেকেও)।',
                'On the "For grown-ups" page, "Reset progress" erases a child’s stars and progress (also in the account when signed in).',
              )}
            </li>
            <li>
              {L(
                'শিক্ষার্থীর পাশে মোছার বোতাম চাপলে শিশু আর তার আঁকা ছবিসহ সব তথ্য সব ডিভাইস আর অ্যাকাউন্ট থেকে মুছে যায়।',
                'The delete button next to a learner removes the child and all their data, drawings included, from every device and the account.',
              )}
            </li>
            <li>
              {L(
                'শিক্ষার্থী বা অগ্রগতি মুছলেও সাইটের পরিসংখ্যানে শিক্ষার্থীর ডাকনাম আর কী কী বদলেছে তার হিসাব থেকে যায়। সেটিও পুরোপুরি মুছতে চাইলে শিক্ষার্থী কোডসহ আমাদের লিখুন:',
                'Deleting a learner or their progress keeps the nickname and the record of changes in the site statistics. To have that removed completely too, write to us with the student code:',
              )}{' '}
              <a href={`mailto:${developer.email}`} className="inline-flex items-center gap-1 font-bold text-sky underline underline-offset-4">
                <Mail size={18} /> {developer.email}
              </a>
            </li>
            <li>
              {L(
                'সাইন আউট করলে অন্য পরিবারের শিক্ষার্থীরা এই ডিভাইস থেকে চলে যায়। ব্রাউজারের সাইট ডেটা মুছলে এই ডিভাইসের সবকিছু মুছে যায়।',
                'Signing out removes other families’ students from this device. Clearing the browser’s site data erases everything on this device.',
              )}
            </li>
            <li>
              {L(
                'শিক্ষকের ঘরে ক্লাস, পড়ানোর হিসাব আর শব্দ কার্ড আলাদা করে মোছা যায়। সব মুছে ফেললে অ্যাকাউন্টে শুধু আপনার সাইন ইনের নাম আর ইমেইল থাকে।',
                'In the teaching area, classes, teaching log entries and word cards can each be deleted. Once all is deleted, the account keeps only your sign-in name and email.',
              )}
            </li>
          </ul>
        </Part>

        <div className="md:col-span-2">
          <Link to="/parents" className="lift inline-flex items-center gap-2 rounded-full bg-tiger px-6 py-2 text-lg font-bold text-white shadow">
            {L('বড়দের পাতায় ফিরি', 'Back to the grown-ups page')}
          </Link>
        </div>
      </div>
    </Page>
  )
}
