/**
 * The spoken prompt above each round of a math step. Kept free of React so the voice script
 * (scripts/generate-voices.mjs) can list every prompt and record a clip for it.
 */
import type { MathStep, ShapeKind } from '../../../content/curriculum/types'
import { toBnDigits as N } from '../../../content/numbers'
import type { Bi } from '../../../lib/types'

type Of<K extends MathStep['kind']> = Extract<MathStep, { kind: K }>
type AddRound = Of<'addTake'>['rounds'][number]

export const shapeName: Record<ShapeKind, Bi> = {
  round: { bn: 'গোল', en: 'round' },
  three: { bn: 'তিনকোনা', en: 'three-cornered (triangle)' },
  four: { bn: 'চারকোনা', en: 'four-cornered' },
}
export const ordinalBn = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ', 'সপ্তম', 'অষ্টম', 'নবম', 'দশম']
export const ordinalEn = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth']

/** Add rounds with small sums are played with pictures; bigger ones with blocks. */
export const withObjects = (r: AddRound) => !!r.emoji && Math.max(r.a, r.op === '+' ? r.a + r.b : 0) <= 20

/** How many rounds a step has (a tally step is one round). */
export const roundCount = (step: MathStep): number => (step.kind === 'tally' ? 1 : 'rounds' in step ? step.rounds.length : 0)

/** The prompt of round i of a math step, or null for a step without rounds. */
export function mathPrompt(step: MathStep, i: number): Bi | null {
  switch (step.kind) {
    case 'addTake': {
      const r = step.rounds[i]
      if (r.story) return r.story
      const objects = withObjects(r)
      if (r.op === '+')
        return objects
          ? { bn: 'ডানের জিনিসগুলোতে চাপ দিয়ে বামের সাথে মেলাও। একসাথে কয়টি হলো?', en: 'Tap the things on the right to put them with the left. How many together?' }
          : { bn: '"একসাথে করি" চাপো, তারপর দশের দল বানাও। মোট কত হলো?', en: 'Press "Put together", then make tens. How many in all?' }
      return objects
        ? { bn: 'যতগুলো সরাতে হবে, ততগুলোতে চাপ দাও। কয়টি রইল?', en: 'Tap the ones to take away. How many are left?' }
        : { bn: 'যতগুলো দশ আর এক সরাতে হবে, সেগুলোতে চাপ দাও। দরকার হলে একটি দশ ভেঙে নাও।', en: 'Tap the tens and ones to take away. Break a ten if you need more ones.' }
    }
    case 'placeValue': {
      const r = step.rounds[i]
      return r.mode === 'build'
        ? { bn: `ব্লক দিয়ে ${N(r.n)} বানাও।`, en: `Make ${r.n} with blocks.` }
        : { bn: 'দশটি করে কাঠি নিয়ে বান্ডিল বানাও। তারপর বলো মোট কয়টি কাঠি।', en: 'Bundle the sticks in tens. Then say how many sticks there are.' }
    }
    case 'groups': {
      const r = step.rounds[i]
      return { bn: `প্রতিটি থালায় ${N(r.each)}টি করে রাখো (থালায় চাপ দাও)। মোট কয়টি হলো?`, en: `Put ${r.each} on each plate (tap a plate). How many in all?` }
    }
    case 'count':
      return { bn: 'প্রতিটি ছবিতে চাপ দিয়ে গোনো। তারপর বলো কয়টি।', en: 'Tap each one to count it. Then say how many.' }
    case 'compare':
      return step.rounds[i].ask
    case 'sign':
      return { bn: 'মাঝে কোন চিহ্ন বসবে? বড় (>), ছোট (<) নাকি সমান (=)?', en: 'Which sign goes in the middle: greater (>), less (<) or equal (=)?' }
    case 'numberLine': {
      const r = step.rounds[i]
      const k = Math.abs(r.move)
      return r.move > 0
        ? { bn: `ব্যাঙ আছে ${N(r.start)}-এ। সামনে ${N(k)} লাফ দাও: পরের সংখ্যায় চাপ দাও।`, en: `The frog is on ${r.start}. Hop ${k} forward: tap the next number.` }
        : { bn: `ব্যাঙ আছে ${N(r.start)}-এ। পেছনে ${N(k)} লাফ দাও: আগের সংখ্যায় চাপ দাও।`, en: `The frog is on ${r.start}. Hop ${k} back: tap the number before.` }
    }
    case 'pattern':
      return { bn: 'খালি ঘরে কী বসবে? নিচ থেকে বেছে চাপ দাও।', en: 'What goes in the empty box? Tap it below.' }
    case 'ordinal': {
      const r = step.rounds[i]
      return r.from === 'left'
        ? { bn: `বাম দিক থেকে ${ordinalBn[r.pos - 1]} কে? তাকে চাপ দাও।`, en: `Who is ${ordinalEn[r.pos - 1]} from the left? Tap it.` }
        : { bn: `ডান দিক থেকে ${ordinalBn[r.pos - 1]} কে? তাকে চাপ দাও।`, en: `Who is ${ordinalEn[r.pos - 1]} from the right? Tap it.` }
    }
    case 'pairs':
      return { bn: 'দুটি দুটি করে চাপ দিয়ে জোড়া বানাও। সবাই জোড়া পেল কি?', en: 'Tap two at a time to make pairs. Does everyone get a partner?' }
    case 'bond':
      return step.rounds[i].hide === 'whole'
        ? { bn: 'দুটি অংশ মিলে কত হয়?', en: 'What do the two parts make together?' }
        : { bn: 'আর কত হলে উপরের সংখ্যাটি হবে?', en: 'Which part is missing to make the top number?' }
    case 'shapes': {
      const n = shapeName[step.rounds[i].target]
      return { bn: `সব ${n.bn} আকৃতি খুঁজে চাপ দাও।`, en: `Find and tap every ${n.en} shape.` }
    }
    case 'money':
      return { bn: `ঠিক ${N(step.rounds[i].target)} টাকা দাও। কয়েন বা নোটে চাপ দাও।`, en: `Pay exactly ${step.rounds[i].target} taka. Tap the coins and notes.` }
    case 'clock': {
      const r = step.rounds[i]
      return r.mode === 'read'
        ? { bn: 'ঘড়িতে কয়টা বাজে?', en: 'What time is it?' }
        : { bn: `ঘড়িতে ${N(r.h)}টা বাজাও: ঘণ্টার কাঁটা কোন সংখ্যায় যাবে, সেখানে চাপ দাও।`, en: `Make it ${r.h} o'clock: tap the number the hour hand points to.` }
    }
    case 'measure': {
      const r = step.rounds[i]
      if (r.type === 'length')
        return { bn: `জিনিসটির নিচের ঘরগুলোতে চাপ দিয়ে ${r.unit.bn} বসাও। কত ${r.unit.bn} লম্বা?`, en: `Tap the boxes under it to lay ${r.unit.en} along it. How many ${r.unit.en} long?` }
      if (r.type === 'weigh') return { bn: 'কোনটি বেশি ভারী? সেই পাল্লায় চাপ দাও।', en: 'Which one is heavier? Tap its pan.' }
      return { bn: 'কাপে চাপ দিয়ে পানি ঢালো। পাত্রটি ভরতে কয় কাপ লাগল?', en: 'Tap the cup to pour water. How many cups fill the jug?' }
    }
    case 'tally':
      return { bn: 'প্রতিটি জিনিসে চাপ দাও: সেটি তার সারিতে একটি দাগ হবে।', en: 'Tap each thing: it becomes a tally mark in its row.' }
    default:
      return null
  }
}
