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
  allowHeaders: ['Content-Type', 'Upgrade', 'Origin', 'Accept'],
  allowMethods: ['POST', 'GET', 'OPTIONS'],
}));

// Upgrade WebSocket request
app.get('/ws', async (c) => {
  const session_id = c.req.query('session_id') || 'forge_session_1';
  const upgradeHeader = c.req.header('Upgrade');
  if (!upgradeHeader || upgradeHeader !== 'websocket') {
    return c.text('Expected Upgrade: websocket', 426);
  }
  
  const id = c.env.SESSION_MEMORY.idFromName(session_id);
  const stub = c.env.SESSION_MEMORY.get(id);
  
  return stub.fetch(c.req.raw);
});


app.post('/interrupt', async (c) => {
  const body = await c.req.json();
  const session_id = body.session_id || 'forge_session_1';
  const id = c.env.SESSION_MEMORY.idFromName(session_id);
  const stub = c.env.SESSION_MEMORY.get(id);
  await stub.interrupt();
  return c.json({ status: "interrupted" });
});

app.post('/analyze', async (c) => {
  const body = await c.req.json();
  const session_id = body.session_id || 'forge_session_1';
  const manuscript_text = body.manuscript_text;
  
  if (!manuscript_text) return c.json({ error: "Missing manuscript text" }, 400);

  const id = c.env.SESSION_MEMORY.idFromName(session_id);
  const stub = c.env.SESSION_MEMORY.get(id);

  c.executionCtx.waitUntil(async function() {
     try {
        const session = await stub.getSession();
        
        const packet = await analyzeManuscriptPacket(
          c.env.GEMINI_API_KEY,
          session,
          manuscript_text
        );

        if (packet) {
           console.log(`[Manuscript Analyzed]`, packet);
           if (packet.memory_updates) {
             const updates: any = {};
             if (packet.memory_updates.characters && packet.memory_updates.characters.length > 0) updates.characters = session.characters.concat(packet.memory_updates.characters);
             if (packet.memory_updates.themes && packet.memory_updates.themes.length > 0) updates.themes = session.themes.concat(packet.memory_updates.themes);
             if (packet.memory_updates.world && packet.memory_updates.world.length > 0) updates.world = session.world.concat(packet.memory_updates.world);
             
             if (Object.keys(updates).length > 0) {
                await stub.updateSession(updates);
             }
           }
           await stub.addMessage('agent', packet.speech_transcript, packet);
        } else {
           await stub.addMessage('agent', "I had trouble deciphering the manuscript. Let's try again.");
        }
     } catch(e) {
        console.error("Background analysis failed", e);
     }
  }());
  return c.json({ status: "processing_manuscript" }, 202);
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

  const voiceId = 'EXAVITQu4vr4xnSDxMaL'; // ElevenLabs default voice ID (Rachel or similar)
  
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
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5
        }
      })
    });

    if (!response.ok) {
       console.error("ElevenLabs API failed", await response.text());
       return c.json({ error: "TTS generation failed" }, 500);
    }

    return new Response(response.body, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (err: any) {
    console.error("Fetch Exception", err);
    return c.json({ error: "Network error calling ElevenLabs" }, 500);
  }
});

app.post('/conversation', async (c) => {
  const body = await c.req.json();
  const { session_id, transcript } = body;
  
  if (!session_id || !transcript) {
    return c.json({ error: "Missing session_id or transcript" }, 400);
  }

  // FAST PATH: Instant dynamic context padding and mode classification
  const fastPathResult = await generateFastPathFiller(c.env.GEMINI_API_KEY, transcript);
  const fastResponse = {
    fast_reply: fastPathResult.reply,
    mode_detected: fastPathResult.mode
  };

  // SLOW PATH: Background deep intelligence rendering
  c.executionCtx.waitUntil(
    (async () => {
       try {
         console.log(`[Deep Processing] Mode [${fastResponse.mode_detected}] -> session ${session_id}...`);
         const id = c.env.SESSION_MEMORY.idFromName(session_id);
         const stub = c.env.SESSION_MEMORY.get(id);
         
         await stub.addMessage('user', transcript);
         const session = await stub.getSession();
         
         const invocationId = await stub.startNewInvocation();
         
         const packet = await processCognitivePacket(
            c.env.GEMINI_API_KEY, 
            session.conversation_history, 
            session,
            transcript, 
            fastResponse.mode_detected
         );
         
         const isValid = await stub.checkInvocation(invocationId);
         if (!isValid) {
            console.log(`[Interrupt] Session ${session_id} changed state. Dropping stale generation.`);
            return;
         }
         
         if (packet) {
            console.log(`[Cognitive Packet Generated]`, packet);
            packet.mode = fastResponse.mode_detected;
            
            // Apply structural memory updates if LLM flagged any context changes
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
                await stub.updateSession(sessionUpdates);
            }
            
            // Transmit transcript & structural packet block to the UI
            await stub.addMessage('agent', packet.speech_transcript, packet);
         }
       } catch (error) {
         console.error("Slow path execution error:", error);
       }
    })()
  );

  return c.json(fastResponse);
});

export default app;
