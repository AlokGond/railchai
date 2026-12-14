import { Armchair, CupSoda, TrainFront } from 'lucide-react'
import { Reveal } from './Reveal'

const steps = [
  {
    no: '01',
    icon: CupSoda,
    title: 'Pick your cup',
    text: 'Kadak, masala, kulhad — or the full tray. Add it to your chai tray.',
  },
  {
    no: '02',
    icon: Armchair,
    title: 'Tell us your berth',
    text: 'Coach, berth, name. No PNR hunting, no platform sprints, no shouting.',
  },
  {
    no: '03',
    icon: TrainFront,
    title: 'We find your seat',
    text: 'A chaiwala walks the aisle on the next pantry round. Chai arrives hot.',
  },
]

export function Protocol() {
  return (
    <section className="protocol" aria-label="How seat delivery works">
      <div className="container">
        <div className="protocol-grid">
          {steps.map((step, i) => {
            const Icon = step.icon
            return (
              <Reveal key={step.no} delay={i * 90} className="protocol-item">
                <div className="protocol-icon">
                  <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                </div>
                <div>
                  <p className="protocol-no">{step.no} / Pantry protocol</p>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
