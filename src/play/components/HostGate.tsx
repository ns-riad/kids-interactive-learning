/** Hosting and reports are for signed-in grown-ups: the same account as the rest of the site. */
import { useEffect, type ReactNode } from 'react'
import { AccountCard } from '../../components/cloud/AccountCard'
import { GrownUpGate } from '../../components/GrownUpGate'
import { Page } from '../../components/Page'
import { useT } from '../../i18n/useT'
import { useCloud } from '../../lib/cloud/CloudContext'
import { Center } from './ui'

export function HostGate({ title, children }: { title: string; children: ReactNode }) {
  const { L } = useT()
  const cloud = useCloud()
  const { fb } = cloud
  useEffect(() => {
    void fb()
  }, [fb])
  return (
    <GrownUpGate title={title}>
      {cloud.status === 'signedIn' ? (
        children
      ) : (
        <Page title={title} backTo="/play">
          {cloud.status === 'loading' ? (
            <Center>
              <p className="text-2xl">{L('অপেক্ষা করুন...', 'Please wait...')}</p>
            </Center>
          ) : (
            <div className="mx-auto grid max-w-xl gap-4 py-6">
              <p className="rounded-[2rem] bg-white p-5 text-lg shadow">
                {L(
                  'কুইজ বানাতে, লাইভ খেলাতে আর ফলাফল রাখতে সাইন ইন করুন। শিক্ষার্থীদের কোনো অ্যাকাউন্ট লাগবে না।',
                  'Sign in to make quizzes, host live games and keep results. Players do not need an account.',
                )}
              </p>
              <AccountCard />
            </div>
          )}
        </Page>
      )}
    </GrownUpGate>
  )
}
