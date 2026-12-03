// SOGIP Group - visiteurs en direct (Durable Object)
// Chaque visiteur du site garde une connexion ouverte ; l'admin reçoit la liste à jour à chaque arrivée, changement de page ou départ.
export class Presence {
  constructor(state) {
    this.state = state;
    this.state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  visiteurs(sauf) {
    return this.state.getWebSockets('v').filter(w => w !== sauf).map(w => { try { return w.deserializeAttachment(); } catch (e) { return null; } }).filter(Boolean);
  }
  diffuser(sauf) {
    const m = JSON.stringify({ t: 'liste', v: this.visiteurs(sauf) });
    for (const w of this.state.getWebSockets('a')) { try { w.send(m); } catch (e) {} }
  }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket attendu', { status: 426 });
    const u = new URL(req.url), [client, serveur] = Object.values(new WebSocketPair());
    if (u.searchParams.get('role') === 'admin') {
      this.state.acceptWebSocket(serveur, ['a']);
      serveur.send(JSON.stringify({ t: 'liste', v: this.visiteurs() }));
    } else {
      const q = k => (u.searchParams.get(k) || '').slice(0, 200);
      this.state.acceptWebSocket(serveur, ['v']);
      serveur.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), p: q('p') || '/', pays: q('c'), app: q('d'), ville: q('v'), depuis: Date.now() });
      this.diffuser();
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, msg) {
    try {
      const d = JSON.parse(msg), a = ws.deserializeAttachment();
      if (a && d && d.p) { a.p = String(d.p).slice(0, 200); ws.serializeAttachment(a); this.diffuser(); }
    } catch (e) {}
  }
  async webSocketClose(ws) { try { ws.close(); } catch (e) {} this.diffuser(ws); }
  async webSocketError(ws) { this.diffuser(ws); }
}
export default { fetch() { return new Response('SOGIP direct'); } };
