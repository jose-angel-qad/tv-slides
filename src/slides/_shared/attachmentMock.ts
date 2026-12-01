import type { Attachment } from '../../components/content/AttachmentView.vue'
import welder from '../../assets/mock/welder-assembly-line.jpg'
import powerPlant from '../../assets/mock/power-plant.jpg'
import rooftopSilos from '../../assets/mock/rooftop-silos.jpg'
import inspector from '../../assets/mock/inspector-tablet.jpg'
import technician from '../../assets/mock/technician-tablet.jpg'
import steelWorker from '../../assets/mock/steel-mill-worker.jpg'
import steelCrew from '../../assets/mock/steel-mill-crew.jpg'
import loto1 from '../../assets/mock/pdf/loto-procedure-p1.svg'
import loto2 from '../../assets/mock/pdf/loto-procedure-p2.svg'
import loto3 from '../../assets/mock/pdf/loto-procedure-p3.svg'
import loto4 from '../../assets/mock/pdf/loto-procedure-p4.svg'
import loto5 from '../../assets/mock/pdf/loto-procedure-p5.svg'

// Sample content for the Highlight and Company update stories. Real manufacturing photos and a
// realistic plant document, so the stories are presentable to stakeholders. The company, people and
// document ("Northfield Foods", SOP-MNT-014) are fictional.

export const photos = {
  steelCrew: { kind: 'image', src: steelCrew, alt: 'Three operators in hard hats at the hot rolling line' },
  steelWorker: { kind: 'image', src: steelWorker, alt: 'Operator walking along the hot rolling line' },
  welder: { kind: 'image', src: welder, alt: 'Welder joining a frame on the body assembly line' },
  inspector: { kind: 'image', src: inspector, alt: 'Quality inspector checking results on a tablet' },
  technician: { kind: 'image', src: technician, alt: 'Maintenance technician reviewing a work order on a tablet' },
  powerPlant: { kind: 'image', src: powerPlant, alt: 'Plant exterior with three stacks' },
  rooftopSilos: { kind: 'image', src: rooftopSilos, alt: 'Exhaust stacks on the plant roof' },
} satisfies Record<string, Attachment>

// A 5-page lockout/tagout procedure, rendered page by page as the TV receives it.
export const lotoProcedure: Attachment = {
  kind: 'pdf',
  pageAspect: 850 / 1100,
  pages: [loto1, loto2, loto3, loto4, loto5].map((src, i) => ({ src, alt: `Lockout/tagout procedure, page ${i + 1}` })),
}

// Text as people write it in TV Setup: one string, no hierarchy.
export const texts = {
  short: '30 days without a recordable injury on the hot rolling line. Thank you for looking out for each other.',
  pdf: 'New lockout/tagout procedure for the Line 3 filler. Review it with your lead before your next shift.',
  inherited: 'Q4 safety focus: hand protection. Wear cut-resistant gloves at every changeover.',
  long:
    'Starting Monday, December 7, all changeovers on Lines 1 to 4 follow the new quick changeover standard. ' +
    'The goal is to bring the average changeover from 38 to 25 minutes by the end of the quarter without skipping any safety or quality check. ' +
    'Each line has a changeover cart with the parts, tools and torque settings for its top five SKUs, and the checklist is now in Redzone under Playbook. ' +
    'Line leads will run a 15 minute huddle at the start of each shift this week to walk through the new steps. ' +
    'If a step does not work for your line, tell your lead or post it in the Line chat so the team can fix it before the next run. ' +
    'Thank you to the Line 2 crew for piloting the standard last month: they cut their changeover time by 11 minutes and kept first pass yield above 99 percent.',
}
