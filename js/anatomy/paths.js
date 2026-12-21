// Geometria anatòmica (viewBox 0 0 200 420). Només es dibuixa la meitat esquerra; l'altra és el mirall.
// Cada múscul apunta a un grup de la classificació existent (group) o a cap (null: no es registra).
// `id` és estable: un futur model 3D (Three.js) ha de fer servir els mateixos identificadors.

export const SILHOUETTE = 'M100,48 L91,49 C91,57 90,61 86,64 C78,68 66,68 59,75 C52,81 49,92 50,104 C48,118 46,132 46,144 C45,156 42,162 42,172 C38,188 36,204 36,224 C33,232 28,243 30,251 L34,249 L34,258 C37,263 43,262 45,257 C48,250 49,241 48,232 C52,216 58,200 61,184 C63,172 65,166 65,156 C67,140 69,128 71,118 C74,132 76,146 76,162 C76,178 72,190 70,204 C67,222 68,246 71,266 C73,284 77,296 77,308 C76,318 73,324 73,336 C73,354 80,376 82,392 C82,398 81,403 76,408 C73,413 79,415 86,415 L93,413 C95,408 92,400 92,394 C93,376 97,354 98,338 C98,326 95,318 95,310 C96,292 99,272 99.5,250 L100.5,222 Z';

export const MUSCLES = {
  front: [
    { id: 'neck', name: 'Coll', group: null, d: 'M92,51 L99.4,52 L99.4,68 L96,65 C93,61 92,57 92,51 Z' },
    { id: 'trap-upper', name: 'Trapezi superior', group: 'back', d: 'M90,59 C87,65 82,67 74,69.5 L94,70.5 C93,67 91,63 90,59 Z' },
    { id: 'delt-lateral', name: 'Deltoide lateral', group: 'shoulders', d: 'M66,72.5 C57,75 52,86 51.5,100 C51.5,106 52.5,111 54,114 C57,106 58,96 61,88 C63,82 66,77 70,73 C69,72.5 67.5,72.3 66,72.5 Z' },
    { id: 'delt-front', name: 'Deltoide anterior', group: 'shoulders', d: 'M72,72.5 C67,77 63,87 60.5,96 C59,102 57,108 56,113 C61,111.5 66,106.5 69,100 C72,92 75,83 80.5,73.5 C78,72.5 75,72 72,72.5 Z' },
    { id: 'chest', name: 'Pectoral', group: 'chest', d: 'M82.5,74 C88,72.5 94,72.5 98.8,75 L98.8,108 C94,112.5 87,114.5 80,112.5 C75,111 71.5,107.5 70.5,102.5 C73.5,93 77.5,82 82.5,74 Z' },
    { id: 'biceps', name: 'Bíceps braquial', group: 'biceps', d: 'M55.5,117 C60,114 65,110 68.5,105 C69.5,118 67,135 63,148 C61,154 58.5,159 55,162 C50,156 49.5,145 51,134 C52,127 53.5,121 55.5,117 Z' },
    { id: 'forearm-flexors', name: 'Flexors de l\'avantbraç', group: 'forearms', d: 'M50,165 C54,167.5 59.5,165 63.5,160 C63.5,174 59.5,188 55.5,200 C52,211 49.5,221 47.5,229.5 L38,228 C38,211 40,195 43.5,183 C45.5,175 47,169 50,165 Z' },
    { id: 'abs-rectus', name: 'Recte abdominal', group: 'abs', d: 'M89,116.5 Q94,114.5 98.8,115.5 L98.8,129.5 Q93,130.5 87.5,130 Z M87.5,133 Q93,132 98.8,132.5 L98.8,146 Q93,147.5 87,146.5 Z M87,149.5 Q93,148.5 98.8,149 L98.8,163 Q93,164.5 88,163.5 Z M88,166.5 Q94,165.5 98.8,166 L98.8,205 Q92.5,197 90,185 Z' },
    { id: 'obliques', name: 'Oblics', group: 'abs', d: 'M72,113 C76,117 81,118.5 86,117.5 L84.5,132 L84,148 L85,168 L87.5,190 C83,187 77,186 73,189 C76,178 78,168 77.5,158 C77,142 74.5,126 72,113 Z' },
    { id: 'quad-lateral', name: 'Vast lateral', group: 'quads', d: 'M72.5,207 C69,222 69,244 72,263 C74,279 77,291 80.5,298 C82,288 81,274 79,258 C77,240 77,223 80,206 C77,204.5 74.5,205 72.5,207 Z' },
    { id: 'quad-rectus', name: 'Recte femoral', group: 'quads', d: 'M82.5,204.5 C88.5,207 91,215 91,227 C91.5,249 89.5,271 86,293 C83,285 81,271 80,256 C78.5,236 79,218 82.5,204.5 Z' },
    { id: 'quad-medial', name: 'Vast medial', group: 'quads', d: 'M92,257 C96,268 97,282 96,294 C95,302 92,306 88,304.5 C85,298 86.5,290 89,282 C91,274 91,265 92,257 Z' },
    { id: 'adductors', name: 'Adductors', group: null, d: 'M90,208 C94.5,214 97.5,219 99,223 C99,236 97,247 94.5,256 C93,250 92.5,243 92.5,236 C92.5,225 92,216 90,208 Z' },
    { id: 'knee', name: 'Genoll', group: null, d: 'M82,308 C85.5,310 90,311 93,308.5 C94,313 92,318.5 87.5,318.5 C83.5,318.5 81.5,313 82,308 Z' },
    { id: 'calf-front-lateral', name: 'Bessó lateral', group: 'calves', d: 'M77,322 C74,332 74,344 77,358 C79,352 80.5,342 80.5,334 C80.5,329 79,324 77,322 Z' },
    { id: 'calf-front-medial', name: 'Bessó medial', group: 'calves', d: 'M93.5,322 C97.5,331 96.5,346 92.5,358 C90.5,350 89.5,341 90,334 C90.5,328 91.5,324 93.5,322 Z' },
    { id: 'tibialis', name: 'Tibial anterior', group: null, d: 'M83,322 C86.5,326 88.5,336 88.5,348 C88.5,364 86.5,380 86.5,392 L83.5,392 C82.5,376 80,362 80.5,349 C81,339 81,329 83,322 Z' },
  ],
  back: [
    { id: 'neck', name: 'Coll', group: null, d: 'M92,48 L99.4,48 L99.4,56 L91.5,58 Z' },
    { id: 'traps', name: 'Trapezi', group: 'back', d: 'M93,57 L99,57 L99,129 C94,117 90.5,101 86.5,89 C82.5,80 76,74.5 68.5,71.5 C78,69 87,65 91,60 Z' },
    { id: 'delt-rear', name: 'Deltoide posterior', group: 'shoulders', d: 'M66,73.5 C57.5,76 52,87 51.5,101 C51.5,107 52.5,111 54,114 C60,110.5 65,105 69,98 C72,92.5 76,87 81,83 C77,78 72,74.5 66,73.5 Z' },
    { id: 'infraspinatus', name: 'Infraespinós i rodó', group: 'back', d: 'M81.5,85.5 C86,91 90.5,102 93.5,113 C86,117 78,115 71,108 C72.5,99 76,91 81.5,85.5 Z' },
    { id: 'lats', name: 'Dorsal ample', group: 'back', d: 'M71,112.5 C78,118.5 86,120 94,117.5 C95.5,124 97.5,129 99,133 L99,149 C94,160 88,168 80,175 C78.5,161 76.5,147 74.5,135 C73,127 71.5,119 71,112.5 Z' },
    { id: 'lower-back', name: 'Erectors lumbars', group: 'back', d: 'M99,154 L99,196 C93,194.5 86,190.5 81,184 C83.5,175 92,165 99,154 Z' },
    { id: 'triceps-long', name: 'Tríceps · cap llarg', group: 'triceps', d: 'M65,108 C69,106 70.5,111 69.5,121 C68.5,135 66,147 61,157 C58,150 58.5,140 60,130 C61,120 62.5,112 65,108 Z' },
    { id: 'triceps-lateral', name: 'Tríceps · cap lateral', group: 'triceps', d: 'M55.5,116 C59,113 63,111.5 61.5,118 C59,128 57.5,140 57.5,151 C55.5,156 52.5,159 50,160.5 C49.5,148 50,136 52,126 C53,121 54,118 55.5,116 Z' },
    { id: 'forearm-extensors', name: 'Extensors de l\'avantbraç', group: 'forearms', d: 'M50,165 C54,167.5 59.5,165 63.5,160 C63.5,174 59.5,188 55.5,200 C52,211 49.5,221 47.5,229.5 L38,228 C38,211 40,195 43.5,183 C45.5,175 47,169 50,165 Z' },
    { id: 'glute-medius', name: 'Gluti mitjà', group: 'glutes', d: 'M77.5,187 C83,192 90,196.5 97,198.5 C89,200.5 81,205 72,213 C72,203 74,194 77.5,187 Z' },
    { id: 'glute-max', name: 'Gluti major', group: 'glutes', d: 'M99,201 L99,231 C94.5,240 85,243.5 76.5,240.5 C71.5,236.5 70,227 71.5,218.5 C78.5,209 88,201.5 99,201 Z' },
    { id: 'ham-lateral', name: 'Bíceps femoral', group: 'hamstrings', d: 'M72,245 C76,248.5 81,248.5 85.5,246.5 C85.5,262 84.5,282 81.5,302 C77,292 73.5,276 72,264 C71.3,256 71.3,250 72,245 Z' },
    { id: 'ham-medial', name: 'Semitendinós', group: 'hamstrings', d: 'M88,246.5 C92,245.5 96,242.5 98.5,238 C98.5,256 96.5,278 93.5,298 L91.5,304 C88.5,290 87.5,271 88,246.5 Z' },
    { id: 'gastroc-lateral', name: 'Bessó lateral', group: 'calves', d: 'M78,317 C73.5,328 73,342 77,355 C79.5,360 83,360.5 85,356 C86,342 84,328 81,317 Z' },
    { id: 'gastroc-medial', name: 'Bessó medial', group: 'calves', d: 'M89,315 C94.5,324 98,338 95.5,353 C93.5,362 89.5,364 87,360 C86,346 86,329 89,315 Z' },
    { id: 'soleus', name: 'Soli', group: 'calves', d: 'M77.5,362 C80.5,366 84,366 85.5,362 L87,366 C89.5,368.5 92.5,366.5 94.5,362 C93.5,374 90.5,386 89.5,394 L84,394 C82,383 79,372 77.5,362 Z' },
  ],
};
