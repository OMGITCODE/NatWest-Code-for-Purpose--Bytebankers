const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001'

export async function queryData(question, onChunk) {
  const res = await fetch(`${BASE_URL}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  })
  
  if (!res.ok) throw new Error(`API error: ${res.status}`)

  const reader = res.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let finalData = {}
  
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() // store the incomplete line
    
    for (const line of lines) {
      if (!line.trim()) continue
      try {
        const chunk = JSON.parse(line)
        // Store chart_base64 specifically if it arrives
        if (chunk.chart_base64) finalData.chart_base64 = chunk.chart_base64
        finalData = { ...finalData, ...chunk }
        if (onChunk) onChunk(chunk, finalData)
      } catch (err) {
        console.error('Failed to parse NDJSON line:', line)
      }
    }
  }
  
  return finalData
}

export async function healthCheck() {
  try {
    const res = await fetch(`${BASE_URL}/health`)
    return res.ok
  } catch {
    return false
  }
}
