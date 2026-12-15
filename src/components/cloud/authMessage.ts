/** Firebase error codes in words a grown-up understands. */
export function authMessage(e: unknown, L: (bn: string, en: string) => string): string {
  const code = (e as { code?: string }).code ?? ''
  const m: Record<string, [string, string]> = {
    'auth/invalid-credential': ['ইমেইল বা পাসওয়ার্ড মেলেনি।', 'Email or password is not right.'],
    'auth/wrong-password': ['পাসওয়ার্ড মেলেনি।', 'Wrong password.'],
    'auth/user-not-found': ['এই ইমেইলে কোনো অ্যাকাউন্ট নেই।', 'No account with this email.'],
    'auth/email-already-in-use': ['এই ইমেইলে আগেই অ্যাকাউন্ট আছে। সাইন ইন করুন।', 'This email already has an account. Please sign in.'],
    'auth/weak-password': ['পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।', 'The password needs at least 6 characters.'],
    'auth/invalid-email': ['ইমেইল ঠিকানাটি ঠিক নয়।', 'That email address is not valid.'],
    'auth/popup-closed-by-user': ['সাইন ইন বন্ধ করা হয়েছে।', 'Sign-in was closed.'],
    'auth/cancelled-popup-request': ['সাইন ইন বন্ধ করা হয়েছে।', 'Sign-in was closed.'],
    'auth/network-request-failed': ['ইন্টারনেট সংযোগ নেই।', 'No internet connection.'],
    'auth/too-many-requests': ['অনেকবার চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করুন।', 'Too many tries. Please wait a little and try again.'],
    'permission-denied': ['এই কাজের অনুমতি নেই।', 'You do not have permission for this.'],
    unavailable: ['ইন্টারনেট সংযোগ নেই।', 'No internet connection.'],
  }
  const hit = m[code]
  return hit ? L(hit[0], hit[1]) : L('কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।', 'Something went wrong. Please try again.') + (code ? ` (${code})` : '')
}
