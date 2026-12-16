import { Cloud, HardDrive, Layers, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Page } from '../components/Page'
import { useT } from '../i18n/useT'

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
            'খেলাঘর কিডস বিনামূল্যে, বিজ্ঞাপন ছাড়া। শিশুদের কোনো অ্যাকাউন্ট লাগে না, আর আমরা শিশুর কাছ থেকে কোনো ব্যক্তিগত তথ্য চাই না। এখানে সহজ ভাষায় লেখা আছে কী রাখা হয়, কোথায় রাখা হয় আর কীভাবে মোছা যায়।',
            'Khelaghor Kids is free and has no adverts. Children never need an account, and we never ask a child for personal details. Here is, in plain words, what is kept, where, and how to delete it.',
          )}
        </p>

        <Part icon={<UserRound className="text-grape" />} title={L('শিশুর শুধু ডাকনাম', 'Nicknames only')}>
          <p>
            {L(
              'প্রতিটি শিশুর জন্য শুধু একটি ডাকনাম, একটি ছবি (প্রাণী), একটি রং আর শ্রেণি রাখা হয়। পুরো নাম, জন্মদিন, ঠিকানা, ফোন নম্বর বা শিশুর ছবি কখনো চাওয়া হয় না। অনুগ্রহ করে পুরো নাম লিখবেন না।',
              'For each child we keep only a nickname, a picture (an animal), a colour and the class. We never ask for a full name, birthday, address, phone number or a photo of the child. Please do not type a full name.',
            )}
          </p>
        </Part>

        <Part icon={<HardDrive className="text-sky" />} title={L('এই ডিভাইসে যা থাকে', 'What stays on this device')}>
          <p>
            {L(
              'তারা, পয়েন্ট, শেষ করা পাঠ, কুইজের ফল, কোন প্রশ্ন আবার আসবে, আঁকা ছবি আর সেটিংস এই ব্রাউজারেই থাকে। সাইন ইন না করলে কিছুই কোথাও পাঠানো হয় না।',
              'Stars, points, finished lessons, quiz results, which questions come back for review, drawings and settings stay in this browser. Without signing in, nothing is sent anywhere.',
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
