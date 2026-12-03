// Compile-time regression cases. An unused @ts-expect-error fails typecheck.
import { filterTasks, saveTasks, validDate } from '../src/tasks.js'
import { SfButton } from '../style-library/styles/pixel-art/index'

validDate('2026-12-03')
// @ts-expect-error Date validation requires an ISO text value.
validDate(123)
// @ts-expect-error Persistence requires the actual setItem interface.
saveTasks({}, [])
// @ts-expect-error Filter fields may not disappear from the consumer contract.
filterTasks([], {}, '2026-12-03')

type ButtonProps = InstanceType<typeof SfButton>['$props']
const nativeAttributes: ButtonProps = { variant: 'primary', form: 'task-form', 'aria-label': '保存', onKeydown: (_event: KeyboardEvent) => {} }
// @ts-expect-error Native attribute support must not erase the variant union.
const wrongVariant: ButtonProps = { variant: 'unregistered-style' }
void nativeAttributes
void wrongVariant
