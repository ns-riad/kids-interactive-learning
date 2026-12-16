/** Shows one interactive math step of a lesson (see MathStep in content/curriculum/types.ts). */
import type { MathStep } from '../../../content/curriculum/types'
import { BondStep, CompareStep, CountStep, NumberLineStep, OrdinalStep, PairsStep, PatternStep, SignStep } from './NumberSteps'
import { AddTakeStep, GroupsStep, PlaceValueStep } from './OperationSteps'
import { ClockStep, MeasureStep, MoneyStep, ShapesStep, TallyStep } from './WorldSteps'

export function MathStepView({ step, lessonId }: { step: MathStep; lessonId: string }) {
  const doneId = `${lessonId}:${step.kind}`
  switch (step.kind) {
    case 'count':
      return <CountStep step={step} doneId={doneId} />
    case 'compare':
      return <CompareStep step={step} doneId={doneId} />
    case 'sign':
      return <SignStep step={step} doneId={doneId} />
    case 'numberLine':
      return <NumberLineStep step={step} doneId={doneId} />
    case 'addTake':
      return <AddTakeStep step={step} doneId={doneId} />
    case 'bond':
      return <BondStep step={step} doneId={doneId} />
    case 'placeValue':
      return <PlaceValueStep step={step} doneId={doneId} />
    case 'shapes':
      return <ShapesStep step={step} doneId={doneId} />
    case 'pattern':
      return <PatternStep step={step} doneId={doneId} />
    case 'money':
      return <MoneyStep step={step} doneId={doneId} />
    case 'clock':
      return <ClockStep step={step} doneId={doneId} />
    case 'measure':
      return <MeasureStep step={step} doneId={doneId} />
    case 'groups':
      return <GroupsStep step={step} doneId={doneId} />
    case 'pairs':
      return <PairsStep step={step} doneId={doneId} />
    case 'ordinal':
      return <OrdinalStep step={step} doneId={doneId} />
    case 'tally':
      return <TallyStep step={step} doneId={doneId} />
  }
}
