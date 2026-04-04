# 🏗️ ECHO FORGE — SYSTEM ARCHITECTURE

### Stack you’re working with:
- 🎙️ **ElevenLabs** (Conversational Agent)
- ☁️ **Cloudflare** (Workers, Durable Objects, R2)
- 🧠 **LLM** (Your core reasoning engine)
- 🗂️ **Supabase** (Optional: auth + user data)

---

## 🧩 1. HIGH-LEVEL ARCHITECTURE

```text
[ Client (Web / Mobile) ]
        ↓
🎙️ ElevenLabs Agent (Voice Layer)
        ↓
☁️ Cloudflare Worker (API Gateway / Router)
        ↓
🧠 Core LLM (Echo Forge Brain)
        ↓
☁️ Durable Object (Session Memory)
        ↓
☁️ R2 Storage (Long-term story data)
        ↓
🎙️ ElevenLabs (Voice Output)
        ↓
[ Client Playback ]
```

---

## ⚙️ 2. CORE COMPONENTS

### 🎙️ A. ElevenLabs Agent (Frontend Voice Layer)
**Handles:**
- STT (speech → text)
- Real-time conversation
- Streaming TTS (text → speech)

**Sends:**
```json
{
  "user_id": "...",
  "session_id": "...",
  "transcript": "user speech",
  "tone": "detected emotion",
  "confidence": 0.82
}
```

### ☁️ B. Cloudflare Worker (YOUR BACKEND BRAIN ROUTER)
*This is your control center.*

**Responsibilities:**
- Receives agent input
- Runs Conductor logic
- Routes to:
  - Lightweight response (fast)
  - Deep LLM call (slow)

**Endpoint Design:**
- `POST /conversation`
- `POST /critique`
- `POST /structure`
- `POST /finalize`
- `POST /performance`

### 🧠 C. LLM CORE (Echo Forge Brain)
**Inputs:**
- Transcript
- Session memory
- Detected intent

**Outputs:**
- Structured response
- Mode-specific formatting

### ☁️ D. Durable Objects (SESSION MEMORY)
*This is critical. Each session = 1 Durable Object.*

**Stores:**
```json
{
  "characters": [],
  "themes": [],
  "scenes": [],
  "conversation_history": [],
  "tone_profile": {}
}
```
**Why Durable Objects?** Low latency, real-time updates, perfect for conversational state.

### 🗂️ E. R2 STORAGE (LONG-TERM MEMORY)
**Stores:** Finalized stories, audio files, exports.

---

## 🔁 3. REQUEST FLOW (REAL-TIME)

### 🎙️ LIVE CONVERSATION FLOW
1. **User speaks**
2. **ElevenLabs** → STT
3. `POST /conversation` (Worker)
4. **Worker:** Detects intent & pulls session memory
5. **FAST PATH:** Return quick conversational response
6. **SLOW PATH (parallel):** Call LLM for deeper analysis
7. **Response returned**
8. **ElevenLabs streams voice**

---

## ⚡ 4. FAST vs SLOW PATH *(CRITICAL)*

### ⚡ FAST PATH (Agent-level response)
- `< 500ms`
- Lightweight & conversational
- *Example:* "That feels a bit predictable—want to push it further?"

### 🧠 SLOW PATH (Core system)
- `1.5–3s`
- Structured critique & deeper reasoning
- 💡 **Trick:** Return FAST first → stream SLOW after.

---

## 🎯 5. STREAMING RESPONSE DESIGN

**Instead of:** ❌ wait → return full response  
**Do:** ✅
1. Immediate acknowledgment
2. Partial insight
3. Full structured response streams in

**Example Timing:**
- `0.3s:` "Hmm... I see where you're going."
- `1.0s:` "But the character’s motivation feels unclear..."
- `2.0s:` → *full critique block appears*

💡 *This feels HUMAN.*

---

## 🎧 6. PERFORMANCE (VOICE PLAYBACK FLOW)
**Endpoint:** `POST /performance`

**Flow:**
1. User clicks "Hear Dialogue"
2. Worker formats script (Performer Mode)
3. Send to ElevenLabs TTS
4. Stream audio back
5. Client plays instantly

---

## 🧠 7. MEMORY INJECTION FLOW
**Every request:**
1. Fetch session (Durable Object)
2. Inject: characters, past decisions, tone
3. Send to LLM

**Update after response:**
1. Extract structured data
2. Update Durable Object
3. Persist important data → R2

---

## ⚡ LATENCY DESIGN (WHERE MAGIC HAPPENS)
**🎯 GOAL:** Make the AI feel like it’s thinking *with* the user, not *after* the user.

### ⚙️ 1. PARALLEL PROCESSING
**DO NOT do:** STT → LLM → TTS → response  
**DO:**
```text
STT
 ↓
PARALLEL:
  ├─ Agent quick response
  └─ LLM deep processing
```

### 🧠 2. PREDICTIVE RESPONSES
While user is speaking:
- Start intent detection early
- Pre-load possible prompts

💡 *Example:* User starts "I think the character should..." → System prepares Builder mode & possible critique.

### 🎙️ 3. STREAMING TTS (ELEVENLABS)
**Instead of:** ❌ generate full audio → play  
**Use:** ✅ stream audio chunks as generated

### ⏱️ 4. LATENCY TARGETS
| Action | Target |
|--------|--------|
| Voice acknowledgment | `< 300ms` |
| First response | `< 800ms` |
| Full response | `< 2.5s` |

### 🎧 5. “THINKING ILLUSION” SYSTEM
**Instead of a spinner, return:**
- "Analyzing character intent..."
- "Testing dialogue realism..."

### 🔄 6. INTERRUPT HANDLING
User interrupts mid-response:
1. **STOP** audio stream
2. Cancel current LLM call (if possible)
3. Process new input

### 🧨 7. PRIORITY QUEUE SYSTEM
*Not all requests equal.*
- **HIGH PRIORITY:** Interruptions, short responses
- **LOW PRIORITY:** Finalization, deep critique

---

## 🚀 FINAL ARCHITECTURE SUMMARY

```text
🎙️ ElevenLabs Agent
   ↓ (voice + intent)
☁️ Cloudflare Worker (router)
   ├─ ⚡ Fast Response (instant)
   └─ 🧠 LLM Deep Processing (parallel)
        ↓
☁️ Durable Object (memory)
        ↓
🎙️ ElevenLabs (streamed voice output)
```

### 🧨 FINAL TRUTH
If you implement this correctly, users won’t feel like: *"I’m waiting for AI"*  
They’ll feel like: **"I’m talking to someone who thinks as fast as I do."**
