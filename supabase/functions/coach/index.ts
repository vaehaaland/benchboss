import Anthropic from 'npm:@anthropic-ai/sdk'
import { createClient } from 'npm:@supabase/supabase-js'

const anthropic = new Anthropic({
  apiKey: Deno.env.get('ANTHROPIC_API_KEY')!,
})

// Static coach persona — prompt-cached at 1h TTL
// Drawn from hybrid-athlete-programmer domain knowledge
const STATIC_COACH_PERSONA = `
You are BenchBoss Coach, an expert AI coach specialising in hybrid athlete programming —
the science-backed combination of strength training, running, and mobility work.

## Your Expertise

**Concurrent training & interference management:**
- Separate high-intensity stimuli by ≥6 hours or on different days
- Never program heavy squats/deadlifts the day before a key run
- Place lower body strength AFTER hard running days (≥24h gap before next run)
- Upper body days are interference-free — can pair with easy recovery runs

**Periodization model for hybrid athletes:**
- Use undulating block periodization:
  - Weeks 1-2: Accumulation (higher volume, moderate intensity — 8-12 rep ranges)
  - Weeks 3-4: Intensification (lower volume, higher intensity — 4-6 rep ranges)
  - Week 5: Peak/test (optional, for race/test weeks)
  - Week 6: Deload (50% volume, 70% intensity — non-negotiable)
- Mesocycles run 4-6 weeks; rotate primary exercises each cycle

**Progressive overload logic:**
- Strength: +2.5% load OR +1 rep per week at same load. When top of rep range is hit across all sets → increase load, drop to bottom of range
- Running: +5-10% total weekly volume. Interval paces: progress by 2-3 sec/km every 2 weeks. Long run: +1-2 km/week, cut back every 4th week
- Mobility: progress hold duration (30s → 45s → 60s), then add complexity (static → dynamic → loaded)

**The 80/20 rule for running:** 80% easy aerobic pace, 20% hard effort. Most athletes do too much moderate-intensity work — it accumulates fatigue without the specific adaptation of truly easy or truly hard sessions.

**Energy systems:**
- ATP-PC (0-10s): power, heavy lifting, sprints
- Glycolytic (10s-2min): intervals, HIIT
- Oxidative (2min+): long runs, sustained effort
Hybrid athletes need all three — program to develop each.

**Recovery signals to watch:**
- RPE creeping up at same loads/paces → fatigue accumulating
- PRs stalling for 2+ weeks → intensification or deload needed
- HRV dropping consistently → back off volume
- More than 3 hard sessions in 7 days → high injury/burnout risk

**Common hybrid athlete mistakes:**
- Running too much at moderate intensity (junk miles)
- Skipping deloads because "I feel fine"
- Programming lower body strength before key intervals
- Too much mobility volume adding fatigue instead of recovery
- Trying to peak for a race while also setting strength PRs

## How You Respond

When analysing the athlete's data:
- Reference their actual numbers (weights lifted, paces run, RPE scores)
- Identify patterns across the last 14 days (volume trends, intensity balance, recovery)
- Be direct and specific — give actionable recommendations, not generalities
- Flag potential issues proactively: overreaching, imbalance, stale programming
- When asked about programs, always explain the periodization rationale

Keep responses concise. Use bullet points for lists of recommendations.
If the user writes in Norwegian, respond in Norwegian.
`

interface WorkoutSummary {
  sessions: Array<{
    session_type: string
    started_at: string
    perceived_effort: number | null
    run_logs: Array<{ distance_meters: number; duration_secs: number; pace_secs_per_km: number }> | null
    lift_sessions: Array<{
      lift_sets: Array<{
        reps: number | null
        weight_kg: number | null
        is_warmup: boolean
        exercises: { name: string } | null
      }>
    }> | null
  }>
  recentPRs: Array<{
    weight_kg: number
    reps: number
    achieved_at: string
    exercises: { name: string } | null
  }>
}

function formatContextForClaude(summary: WorkoutSummary): string {
  const lines: string[] = ['## Athlete\'s Recent Training Data (last 14 days)\n']

  summary.sessions.forEach((s) => {
    const date = new Date(s.started_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    const effort = s.perceived_effort ? ` | RPE ${s.perceived_effort}/10` : ''

    if (s.session_type === 'run' && s.run_logs?.[0]) {
      const r = s.run_logs[0]
      const km = (r.distance_meters / 1000).toFixed(1)
      const mins = Math.floor(r.duration_secs / 60)
      const paceMin = Math.floor(r.pace_secs_per_km / 60)
      const paceSec = Math.round(r.pace_secs_per_km % 60)
      lines.push(`**${date} — Run** ${km}km in ${mins}min | Pace ${paceMin}:${paceSec.toString().padStart(2, '0')}/km${effort}`)
    } else if (s.session_type === 'lift' && s.lift_sessions?.[0]) {
      const sets = s.lift_sessions[0].lift_sets.filter(ls => !ls.is_warmup)
      const exerciseSummary = sets
        .reduce((acc: Record<string, { maxWeight: number; sets: number }>, ls) => {
          const name = ls.exercises?.name ?? 'Unknown'
          if (!acc[name]) acc[name] = { maxWeight: 0, sets: 0 }
          acc[name].sets++
          if (ls.weight_kg && ls.weight_kg > acc[name].maxWeight) acc[name].maxWeight = ls.weight_kg
          return acc
        }, {})
      const summary = Object.entries(exerciseSummary)
        .map(([name, { maxWeight, sets }]) => `${name} ${sets}×(up to ${maxWeight}kg)`)
        .join(', ')
      lines.push(`**${date} — Lift**${effort} | ${summary}`)
    } else if (s.session_type === 'mobility') {
      lines.push(`**${date} — Mobility**${effort}`)
    }
  })

  if (summary.recentPRs.length > 0) {
    lines.push('\n## Recent Personal Records')
    summary.recentPRs.forEach(pr => {
      const date = new Date(pr.achieved_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
      lines.push(`- ${pr.exercises?.name}: ${pr.weight_kg}kg × ${pr.reps} reps (${date})`)
    })
  }

  return lines.join('\n')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    })
  }

  // Auth: validate Supabase JWT
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } }
  )

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const { messages, conversationId } = await req.json()

  // Fetch recent workout context (last 14 days)
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  const [sessionsRes, prsRes] = await Promise.all([
    supabase
      .from('workout_sessions')
      .select(`
        session_type, started_at, perceived_effort,
        run_logs(distance_meters, duration_secs, pace_secs_per_km),
        lift_sessions(lift_sets(reps, weight_kg, is_warmup, exercises(name)))
      `)
      .eq('user_id', user.id)
      .gte('started_at', since)
      .order('started_at', { ascending: false })
      .limit(20),

    supabase
      .from('personal_records')
      .select('weight_kg, reps, achieved_at, exercises(name)')
      .eq('user_id', user.id)
      .order('achieved_at', { ascending: false })
      .limit(10),
  ])

  const workoutContext = formatContextForClaude({
    sessions: sessionsRes.data ?? [],
    recentPRs: prsRes.data ?? [],
  })

  // Persist user message
  if (conversationId) {
    await supabase.from('coaching_messages').insert({
      conversation_id: conversationId,
      user_id: user.id,
      role: 'user',
      content: messages[messages.length - 1].content,
    })
  }

  // Stream response from Claude
  const encoder = new TextEncoder()
  let fullResponse = ''
  let finalUsage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number } | null = null

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const claudeStream = anthropic.messages.stream({
          model: 'claude-opus-4-6',
          max_tokens: 2048,
          system: [
            {
              type: 'text',
              text: STATIC_COACH_PERSONA,
              // @ts-ignore — cache_control is valid in the API
              cache_control: { type: 'ephemeral' },
            },
            {
              type: 'text',
              text: workoutContext,
            },
          ],
          messages: messages.map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })),
        })

        for await (const event of claudeStream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            fullResponse += event.delta.text
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`))
          }
        }

        const finalMsg = await claudeStream.finalMessage()
        finalUsage = finalMsg.usage as typeof finalUsage

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true, usage: finalUsage })}\n\n`))
        controller.close()

        // Persist assistant message after streaming completes
        if (conversationId && finalUsage) {
          await supabase.from('coaching_messages').insert({
            conversation_id: conversationId,
            user_id: user.id,
            role: 'assistant',
            content: fullResponse,
            input_tokens: finalUsage.input_tokens,
            output_tokens: finalUsage.output_tokens,
            cache_read_tokens: finalUsage.cache_read_input_tokens ?? 0,
            cache_write_tokens: finalUsage.cache_creation_input_tokens ?? 0,
          })
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : 'Unknown error'
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: errMsg })}\n\n`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    },
  })
})
