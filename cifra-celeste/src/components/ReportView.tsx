import type { Report } from '@/lib/report';
import Wheel from './Wheel';

export default function ReportView({ report }: { report: Report }) {
  const n = report.numbers;
  return (
    <article className="panel">
      <h2>{report.name}</h2>
      <p className="lead">{report.subtitle}</p>
      {report.chart && <Wheel chart={report.chart} />}
      {n && (
        <div className="numbers">
          {([['Motivação', n.motivacao], ['Impressão', n.impressao], ['Expressão', n.expressao], ['Destino', n.destino], ['Missão', n.missao], ['Ano pessoal', n.anoPessoal]] as const)
            .map(([label, value]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}
        </div>
      )}
      {report.sections.map((s) => (
        <section key={s.title} style={{ marginTop: 28 }}>
          <h2>{s.title}</h2>
          {s.items.map((i) => <div className="item" key={i.heading}><h3>{i.heading}</h3><p>{i.text}</p></div>)}
        </section>
      ))}
      <button className="no-print" style={{ marginTop: 20 }} onClick={() => window.print()}>Salvar em PDF / imprimir</button>
    </article>
  );
}
