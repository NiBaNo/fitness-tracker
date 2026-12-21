// Interfície d'exportació (a Perfil): ZIP de CSV, còpia JSON i informe imprimible en PDF.
import { buildExportFiles, zipStore } from './lib/export.js';
import { buildReport, reportHTML } from './lib/report.js';

const legacyProfile = window.renderProfile;
const stamp = () => new Date().toISOString().slice(0, 10);
const data = () => ({ sessions: state.sessions, sets: state.workoutSets, exercises: state.exercises, routines: state.routines, measurements: state.measurements, scheduled: state.scheduled });

function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
}

window.renderProfile = function () {
  legacyProfile();
  const host = $('#view-profile');
  if (!host || $('#export-card')) return;
  host.insertAdjacentHTML('beforeend', `<div class="card" id="export-card" style="margin-top:18px"><div class="card-title"><div><p class="eyebrow">DADES</p><h3>Exportació i còpia</h3></div></div>
    <p class="muted">Descarrega les teves dades. Les sèries antigues inclouen els valors originals i la seva lectura interpretada.</p>
    <div class="head-actions" style="margin-top:12px"><button class="secondary-btn" id="exp-zip">ZIP amb CSV</button><button class="secondary-btn" id="exp-json">Còpia JSON</button><button class="primary-btn" id="exp-pdf">Informe PDF</button></div></div>`);
  $('#exp-zip').onclick = () => { download(`fitness-tracker-${stamp()}.zip`, zipStore(buildExportFiles(data())), 'application/zip'); toast('ZIP descarregat'); };
  $('#exp-json').onclick = () => { download(`fitness-tracker-copia-${stamp()}.json`, JSON.stringify({ exported_at: new Date().toISOString(), ...data() }, null, 1), 'application/json'); toast('Còpia descarregada'); };
  $('#exp-pdf').onclick = () => {
    const w = window.open('', '_blank');
    if (!w) return toast('El navegador ha bloquejat la finestra. Permet les finestres emergents.', 'error');
    w.document.write(reportHTML(buildReport(data()))); w.document.close(); w.focus(); setTimeout(() => w.print(), 300); // «Desa com a PDF»
  };
};
