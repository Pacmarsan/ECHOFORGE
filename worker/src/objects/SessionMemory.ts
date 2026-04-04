import { DurableObject } from "cloudflare:workers";

export interface StorySession {
  session_id: string;
  characters: any[];
  themes: string[];
  world: any[];
  conversation_history: Array<{ role: string; content: string; timestamp: number }>;
  last_mode: string;
}

export class SessionMemory extends DurableObject {
  sessions: Set<WebSocket>;

  constructor(ctx: any, env: any) {
    super(ctx, env);
    this.sessions = new Set();
  }

  async fetch(request: Request): Promise<Response> {
    const upgradeHeader = request.headers.get("Upgrade");
    if (upgradeHeader === "websocket") {
      const [client, server] = Object.values(new WebSocketPair());
      
      this.ctx.acceptWebSocket(server);
      this.sessions.add(server);
      
      return new Response(null, {
        status: 101,
        webSocket: client
      });
    }
    return new Response("Expected WebSocket", { status: 426 });
  }

  webSocketClose(ws: WebSocket) {
    this.sessions.delete(ws);
  }

  webSocketError(ws: WebSocket) {
    this.sessions.delete(ws);
  }

  broadcast(message: any) {
    const data = JSON.stringify(message);
    for (const ws of this.sessions) {
      try { ws.send(data); } catch (e) { this.sessions.delete(ws); }
    }
  }

  async getSession(): Promise<StorySession> {
    let session = await this.ctx.storage.get<StorySession>("session_data");
    if (!session) {
      session = {
         session_id: this.ctx.id.toString(),
         characters: [],
         themes: [],
         world: [],
         conversation_history: [],
         last_mode: "Builder"
      };
      await this.ctx.storage.put("session_data", session);
    }
    return session;
  }

  async updateSession(updates: Partial<StorySession>): Promise<StorySession> {
    const current = await this.getSession();
    const updated = { ...current, ...updates };
    await this.ctx.storage.put("session_data", updated);
    this.broadcast({ type: 'session_update', state: updated });
    return updated;
  }

  async addMessage(role: string, content: string, packetPayload?: any): Promise<StorySession> {
    const session = await this.getSession();
    session.conversation_history.push({ role, content, timestamp: Date.now() });
    await this.ctx.storage.put("session_data", session);
    
    // Broadcast down to React UI
    this.broadcast({ type: 'new_message', role, content, packet: packetPayload });
    
    return session;
  }

  // INTERRUPT HANDLING LOGIC
  async startNewInvocation(): Promise<number> {
    let id = await this.ctx.storage.get<number>("invocation_id") || 0;
    id += 1;
    await this.ctx.storage.put("invocation_id", id);
    return id;
  }

  async checkInvocation(id: number): Promise<boolean> {
    const current = await this.ctx.storage.get<number>("invocation_id") || 0;
    return current === id;
  }
  
  async interrupt(): Promise<void> {
    let id = await this.ctx.storage.get<number>("invocation_id") || 0;
    id += 1;
    await this.ctx.storage.put("invocation_id", id);
  }

  // SESSION SNAPSHOT STORAGE (Archive)
  async saveSnapshot(name: string): Promise<void> {
    const session = await this.getSession();
    const snapshots = await this.ctx.storage.get<Record<string, any>>("snapshots") || {};
    snapshots[name] = {
      characters: session.characters,
      themes: session.themes,
      world: session.world,
      conversation_history: session.conversation_history,
      last_mode: session.last_mode,
      date: new Date().toISOString().split('T')[0],
      message_count: session.conversation_history.length,
    };
    await this.ctx.storage.put("snapshots", snapshots);
  }

  async listSnapshots(): Promise<any[]> {
    const snapshots = await this.ctx.storage.get<Record<string, any>>("snapshots") || {};
    return Object.entries(snapshots).map(([key, val]) => ({
      id: key,
      title: key,
      date: val.date,
      characters: val.characters?.length || 0,
      themes: val.themes?.length || 0,
      world: val.world?.length || 0,
      messages: val.message_count || 0,
    }));
  }

  async loadSnapshot(name: string): Promise<any | null> {
    const snapshots = await this.ctx.storage.get<Record<string, any>>("snapshots") || {};
    const snap = snapshots[name];
    if (!snap) return null;
    
    // Restore session state from snapshot
    const restored: StorySession = {
      session_id: this.ctx.id.toString(),
      characters: snap.characters || [],
      themes: snap.themes || [],
      world: snap.world || [],
      conversation_history: snap.conversation_history || [],
      last_mode: snap.last_mode || 'Builder',
    };
    await this.ctx.storage.put("session_data", restored);
    return restored;
  }
}
