import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
let chaves = null;
let used = new Set();
let reservations = {};
let plays = 0;
function loadChaves() {
  if (!chaves) {
    const __dirname = dirname(fileURLToPath(import.meta.url));
    const filePath = join(__dirname, '_data', 'chaves.json');
    chaves = JSON.parse(readFileSync(filePath, 'utf-8'));
  }
}
export default async (req) => {
  loadChaves();
  const now = Date.now();
  const RES_TTL_MS = 10 * 60 * 1000;
  for (const key in reservations) {
    if (now - reservations[key] > RES_TTL_MS) delete reservations[key];
  }
  try {
    const body = await req.json();
    const action = body?.action;
    if (action === 'validar') {
      const chave = body.chave;
      if (!chave) return new Response(JSON.stringify({ valido:false, msg:'Chave ausente' }), {status:400, headers:{'content-type':'application/json'}});
      if (!chaves.includes(chave)) return new Response(JSON.stringify({ valido:false, msg:'Chave inválida' }), {status:200, headers:{'content-type':'application/json'}});
      if (used.has(chave)) return new Response(JSON.stringify({ valido:false, msg:'Chave já utilizada' }), {status:200, headers:{'content-type':'application/json'}});
      if (reservations[chave]) return new Response(JSON.stringify({ valido:false, msg:'Chave já em uso. Tente novamente em alguns minutos.' }), {status:200, headers:{'content-type':'application/json'}});
      reservations[chave] = now;
      return new Response(JSON.stringify({ valido:true }), {status:200, headers:{'content-type':'application/json'}});
    }
    if (action === 'spin') {
      const { nome, telefone, pedido, hora, chave } = body;
      if (!nome || !telefone || !pedido || !hora || !chave) {
        return new Response(JSON.stringify({ sucesso:false, msg:'Dados incompletos' }), {status:400, headers:{'content-type':'application/json'}});
      }
      if (!chaves.includes(chave)) return new Response(JSON.stringify({ sucesso:false, msg:'Chave inválida' }), {status:200, headers:{'content-type':'application/json'}});
      if (used.has(chave)) return new Response(JSON.stringify({ sucesso:false, msg:'Chave já utilizada' }), {status:200, headers:{'content-type':'application/json'}});
      if (!reservations[chave] || now - reservations[chave] > RES_TTL_MS) {
        return new Response(JSON.stringify({ sucesso:false, msg:'Sua reserva expirou. Valide a chave novamente.' }), {status:200, headers:{'content-type':'application/json'}});
      }
      plays += 1;
      const premios = ['6 Mini Salgados','Desconto 10%','Refri 350ml','Combo Família (30 salgados)','Não foi dessa vez','Não foi dessa vez','Não foi dessa vez','Não foi dessa vez'];
      let chosen;
      if (plays % 4 === 0) {
        const winning = premios.filter(p => !p.includes('Não'));
        chosen = winning[Math.floor(Math.random()*winning.length)];
      } else {
        chosen = premios[Math.floor(Math.random()*premios.length)];
      }
      used.add(chave);
      delete reservations[chave];
      return new Response(JSON.stringify({ sucesso:true, premio: chosen }), {status:200, headers:{'content-type':'application/json'}});
    }
    return new Response(JSON.stringify({ msg:'Ação inválida' }), {status:400, headers:{'content-type':'application/json'}});
  } catch (e) {
    return new Response(JSON.stringify({ sucesso:false, msg:'Erro no servidor' }), {status:500, headers:{'content-type':'application/json'}});
  }
};
