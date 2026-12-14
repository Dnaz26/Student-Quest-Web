import type { IncomingMessage, ServerResponse } from "node:http";

export const config = { maxDuration: 120 };
const attempts = new Map<string,number>();
export default async function portrait(req: IncomingMessage, res: ServerResponse, key = process.env.OPENAI_API_KEY, anon = process.env.VITE_SUPABASE_ANON_KEY) {
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Content-Type","application/json");
  function send(status:number, data:object = {}) {
    res.statusCode=status;
    res.end(JSON.stringify(data));
  }
  if (!key || !anon) return send(503);
  if (req.method==="GET") return send(200,{available:true});
  if (req.method!=="POST") return send(405);
  const authorization=req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return send(401);
  try {
    const auth=await fetch("https://zxqvhyqvcwwgavxabrog.supabase.co/auth/v1/user",{headers:{authorization,apikey:anon}});
    if (!auth.ok) return send(401);
    const {id}=await auth.json() as {id?:string};
    if (!id) return send(401);
    let body=(req as IncomingMessage & {body?:unknown}).body;
    if (!body) {
      let raw="";
      for await (const chunk of req) {
        raw+=chunk;
        if (raw.length>1500000) return send(413);
      }
      body=raw;
    }
    if (typeof body==="string") body=JSON.parse(body);
    if (!body || typeof body!=="object") return send(400);
    const {photo,cut,color,detail}=body as Record<string,string>;
    if (!["Classic suit","Tailored blazer","Fitted suit"].includes(cut) ||
        !["Navy","Charcoal","Black","Ivory"].includes(color) ||
        !["Open collar","Blue tie","Burgundy tie","Blouse"].includes(detail) ||
        typeof photo!=="string" || photo.length>1500000 || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(photo)) return send(400);
    const now=Date.now();
    for (const [user,expiry] of attempts) if (expiry<=now) attempts.delete(user);
    if (attempts.has(id)) return send(429);
    attempts.set(id,now+60000);
    const form=new FormData();
    form.set("model",process.env.PORTRAIT_MODEL || "gpt-image-1.5");
    form.set("size","1024x1024");
    form.set("image",new Blob([new Uint8Array(Buffer.from(photo.split(",")[1],"base64"))],{type:"image/jpeg"}),"portrait.jpg");
    form.set("prompt",`Create a natural school headshot of the same student. Preserve identity, facial features, skin tone, age, expression, hairstyle, glasses and religious headwear. Change only clothing, lighting and background. Age-appropriate ${color} ${cut}, white shirt with ${detail}. Soft light, slate studio backdrop. Center face with headroom and shoulders inside a square crop. No text or retouching.`);
    const result=await fetch("https://api.openai.com/v1/images/edits",{method:"POST",headers:{Authorization:"Bearer "+key},body:form,signal:AbortSignal.timeout(105000)});
    if (!result.ok) return send(502);
    const image=(await result.json() as {data?:{b64_json:string}[]}).data?.[0]?.b64_json;
    if (!image) return send(502);
    send(200,{image});
  } catch {send(502);}
}
