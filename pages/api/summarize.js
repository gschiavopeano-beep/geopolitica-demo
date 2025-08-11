// Endpoint proxy per sintetizzare testi con OpenAI (opzionale)
// Se vuoi abilitarlo, imposta OPENAI_API_KEY nelle variabili d'ambiente.
export default async function handler(req, res){
  const { text } = req.body || {}
  if(!text){
    return res.status(400).json({ error: 'text missing' })
  }
  const key = process.env.OPENAI_API_KEY
  if(!key){
    // fallback: return first 200 chars
    return res.status(200).json({ summary: text.slice(0,200) + (text.length>200 ? '…' : '') })
  }
  // In produzione, qui faresti fetch all'API OpenAI e ritorneresti la sintesi.
  return res.status(200).json({ summary: text.slice(0,200) + (text.length>200 ? '…' : '') })
}
