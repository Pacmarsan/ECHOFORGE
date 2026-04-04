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

  // ARTIFACT STORAGE (replaces R2)
  async saveArtifact(name: string, content: string): Promise<void> {
    const artifacts = await this.ctx.storage.get<Record<string, { content: string; date: string; size: number }>>("artifacts") || {};
    artifacts[name] = { content, date: new Date().toISOString().split('T')[0], size: content.length };
    await this.ctx.storage.put("artifacts", artifacts);
  }

  async listArtifacts(): Promise<any[]> {
    const artifacts = await this.ctx.storage.get<Record<string, { content: string; date: string; size: number }>>("artifacts") || {};
    return Object.entries(artifacts).map(([key, val]) => ({
      id: key,
      title: key.replace('.md', ''),
      date: val.date,
      desc: `Archived Session (${val.size} bytes). Contains full world lore and transcripts.`,
      image: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop"
    }));
  }

  async getArtifact(name: string): Promise<string | null> {
    const artifacts = await this.ctx.storage.get<Record<string, { content: string; date: string; size: number }>>("artifacts") || {};
    return artifacts[name]?.content || null;
  }
}
