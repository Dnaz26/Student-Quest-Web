import { useState } from "react";
import { getSupabase } from "@/lib/supabase";

export async function preparePhoto(file:Blob) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>15000000)
    throw Error("Choose a JPG, PNG or WebP up to 15 MB.");
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement("canvas");
    const ratio=Math.min(1,1024/Math.max(image.naturalWidth,image.naturalHeight));
    canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
    const ctx=canvas.getContext("2d")!;
    ctx.fillStyle="#142747";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/jpeg",.86);
  } finally { URL.revokeObjectURL(url); }
}

export function PortraitStudio({photo,apply}:{photo:string;apply:(value:string)=>void}) {
  const [cut,setCut]=useState("Classic suit");
  const [color,setColor]=useState("Navy");
  const [detail,setDetail]=useState("Open collar");
  const [result,setResult]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function generate(){
    setBusy(true);
    setMessage("");
    try {
      const available=await fetch("/api/portrait");
      if(!available.ok || !(await available.json().catch(()=>null))?.available)
        return setMessage("AI portraits aren’t configured here. You can still save your original photo.");
      const {data}=await getSupabase().auth.getSession();
      if(!data.session) return setMessage("Sign in to create a portrait.");
      const response=await fetch("/api/portrait",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+data.session.access_token},body:JSON.stringify({photo,cut,color,detail})});
      if(response.status===429) return setMessage("Wait a minute before creating another portrait.");
      if(!response.ok) throw Error();
      const {image}=await response.json();
      const bytes=Uint8Array.from(atob(image),c=>c.charCodeAt(0));
      setResult(await preparePhoto(new Blob([bytes],{type:"image/png"})));
    } catch {setMessage("Couldn’t create a portrait. Your original is unchanged.");}
    finally {setBusy(false);}
  }
  function choices(title:string,items:string[],selected:string,choose:(s:string)=>void){
    return <fieldset disabled={busy}><legend>{title}</legend>{items.map(item=><button type="button" key={item} aria-pressed={selected===item} onClick={()=>choose(item)}>{item}</button>)}</fieldset>;
  }
  return <details className="sq-studio"><summary>AI portrait studio · Optional</summary>
    {result ? <><img src={result} alt="Your AI portrait preview"/>
      <button type="button" onClick={()=>apply(result)}>Use portrait</button>
      <button type="button" onClick={()=>setResult("")}>Keep original</button></> :
      <>{choices("1 · Outfit",["Classic suit","Tailored blazer","Fitted suit"],cut,setCut)}
      {choices("2 · Color",["Navy","Charcoal","Black","Ivory"],color,setColor)}
      {choices("3 · Finish",["Open collar","Blue tie","Burgundy tie","Blouse"],detail,setDetail)}
      <p>Creating a preview sends your full photo and choices to OpenAI. Only upload your own portrait. Review the result before saving.</p>
      <button type="button" aria-pressed="true" disabled={busy} onClick={generate}>{busy?"Creating portrait…":"Create AI preview"}</button>
      <p role="status">{message}</p></>}
  </details>;
}
