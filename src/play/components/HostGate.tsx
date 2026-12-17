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
            <div className="mx-auto w-full max-w-xl py-6">
              <AccountCard
                need={L(
                  'কুইজ বানাতে, লাইভ খেলাতে আর ফলাফল রাখতে সাইন ইন করুন। খেলোয়াড়দের কোনো অ্যাকাউন্ট লাগবে না: তারা পিন, কিউআর কোড বা লিংক দিয়ে যোগ দেয়।',
                  'Sign in to make quizzes, host live games and keep results. Players do not need an account: they join with the PIN, QR code or link.',
                )}
              />
            </div>
          )}
        </Page>
      )}
    </GrownUpGate>
  )
}
