import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { SessionMemory } from './objects/SessionMemory';
import { processCognitivePacket, generateFastPathFiller, analyzeManuscriptPacket } from './services/llm';

export { SessionMemory };

type Bindings = {
  SESSION_MEMORY: DurableObjectNamespace<SessionMemory>;
  GEMINI_API_KEY: string;
  ELEVENLABS_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Origin', 'Accept'],
  allowMethods: ['POST', 'GET', 'OPTIONS'],
}));

app.post('/interrupt', async (c) => {
  const body = await c.req.json();
  const session_id = body.session_id || 'forge_session_1';
  const id = c.env.SESSION_MEMORY.idFromName(session_id);
  const stub = c.env.SESSION_MEMORY.get(id);
  await stub.interrupt();
  return c.json({ status: "interrupted" });
});

// SYNCHRONOUS conversation — returns the full cognitive packet directly
app.post('/conversation', async (c) => {
  const body = await c.req.json();
  const { session_id, transcript } = body;
  
  if (!session_id || !transcript) {
    return c.json({ error: "Missing session_id or transcript" }, 400);
  }

  const id = c.env.SESSION_MEMORY.idFromName(session_id);
  const stub = c.env.SESSION_MEMORY.get(id);

  await stub.addMessage('user', transcript);
  const session = await stub.getSession();

  const invocationId = await stub.startNewInvocation();

  // Run fast classification + deep processing in sequence
  const fastPathResult = await generateFastPathFiller(c.env.GEMINI_API_KEY, transcript);

  const packet = await processCognitivePacket(
    c.env.GEMINI_API_KEY,
    session.conversation_history,
    session,
    transcript,
    fastPathResult.mode
  );

  const isValid = await stub.checkInvocation(invocationId);
  if (!isValid) {
    return c.json({ status: "interrupted" });
  }

  if (packet) {
    packet.mode = fastPathResult.mode;

    // Apply memory updates
    if (packet.memory_updates) {
      const sessionUpdates: any = {};
      if (packet.memory_updates.characters) {
        sessionUpdates.characters = (session.characters || []).concat(packet.memory_updates.characters);
      }
      if (packet.memory_updates.themes) {
        sessionUpdates.themes = (session.themes || []).concat(packet.memory_updates.themes);
      }
      if (packet.memory_updates.world) {
        sessionUpdates.world = (session.world || []).concat(packet.memory_updates.world);
      }
      if (Object.keys(sessionUpdates).length > 0) {
        await stub.updateSession(sessionUpdates);
      }
    }

    await stub.addMessage('agent', packet.speech_transcript, packet);

    // Return full session state + packet directly
    const updatedSession = await stub.getSession();
    return c.json({
      packet,
      memory: {
        characters: updatedSession.characters,
        themes: updatedSession.themes,
        world: updatedSession.world
      }
    });
  }

  return c.json({ packet: null, memory: null });
});

// SYNCHRONOUS manuscript analysis — returns the critique directly
app.post('/analyze', async (c) => {
  const body = await c.req.json();
  const session_id = body.session_id || 'forge_session_1';
  const manuscript_text = body.manuscript_text;
  
  if (!manuscript_text) return c.json({ error: "Missing manuscript text" }, 400);

  const id = c.env.SESSION_MEMORY.idFromName(session_id);
  const stub = c.env.SESSION_MEMORY.get(id);
  const session = await stub.getSession();

  const packet = await analyzeManuscriptPacket(
    c.env.GEMINI_API_KEY,
    session,
    manuscript_text
  );

  if (packet) {
    if (packet.memory_updates) {
      const updates: any = {};
      if (packet.memory_updates.characters?.length > 0) updates.characters = session.characters.concat(packet.memory_updates.characters);
      if (packet.memory_updates.themes?.length > 0) updates.themes = session.themes.concat(packet.memory_updates.themes);
      if (packet.memory_updates.world?.length > 0) updates.world = session.world.concat(packet.memory_updates.world);
      if (Object.keys(updates).length > 0) {
        await stub.updateSession(updates);
      }
    }
    await stub.addMessage('agent', packet.speech_transcript, packet);

    const updatedSession = await stub.getSession();
    return c.json({
      packet,
      memory: {
        characters: updatedSession.characters,
        themes: updatedSession.themes,
        world: updatedSession.world
      }
    });
  }

  return c.json({ packet: null, memory: null });
});

app.post('/finalize', async (c) => {
  const body = await c.req.json();
  const session_id = body.session_id || 'forge_session_1';
  const id = c.env.SESSION_MEMORY.idFromName(session_id);
  const stub = c.env.SESSION_MEMORY.get(id);
  
  const session = await stub.getSession();
  const artifactName = `Artifact_${Date.now()}.md`;
  
  const markdown = `# Echo Forge Finalized Draft\n## Lore & Context\n**Characters:** ${JSON.stringify(session.characters)}\n**Themes:** ${JSON.stringify(session.themes)}\n**World:** ${JSON.stringify(session.world)}\n\n## Dialogue Transcript\n${session.conversation_history.map(m => `**${m.role.toUpperCase()}:** ${m.content}`).join('\n\n')}`;

  await stub.saveArtifact(artifactName, markdown);
  return c.json({ success: true, artifact: artifactName });
});

app.get('/archive', async (c) => {
  const id = c.env.SESSION_MEMORY.idFromName('forge_session_1');
  const stub = c.env.SESSION_MEMORY.get(id);
  const artifacts = await stub.listArtifacts();
  return c.json(artifacts);
});

app.get('/archive/:id', async (c) => {
  const artifactId = c.req.param('id');
  const id = c.env.SESSION_MEMORY.idFromName('forge_session_1');
  const stub = c.env.SESSION_MEMORY.get(id);
  const content = await stub.getArtifact(artifactId);

  if (!content) {
    return c.text('Artifact not found', 404);
  }

  return new Response(content, {
    headers: { 'Content-Type': 'text/markdown', 'Access-Control-Allow-Origin': '*' }
  });
});

app.post('/performance', async (c) => {
  const body = await c.req.json();
  const text = body.text;
  if (!text) return c.json({ error: "Missing text" }, 400);

  const voiceId = 'EXAVITQu4vr4xnSDxMaL';
  
  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'xi-api-key': c.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: text,
        model_id: "eleven_monolingual_v1",
        voice_settings: { stability: 0.5, similarity_boost: 0.5 }
      })
    });

    if (!response.ok) {
       console.error("ElevenLabs API failed", await response.text());
       return c.json({ error: "TTS generation failed" }, 500);
    }

    return new Response(response.body, {
      headers: { 'Content-Type': 'audio/mpeg', 'Access-Control-Allow-Origin': '*' }
    });
  } catch (err: any) {
    console.error("Fetch Exception", err);
    return c.json({ error: "Network error calling ElevenLabs" }, 500);
  }
});

// Health check
app.get('/', (c) => c.json({ status: 'Echo Forge Worker Online', version: '2.0' }));

export default app;
