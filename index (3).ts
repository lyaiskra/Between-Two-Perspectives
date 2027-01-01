import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({message:"Method not allowed."},405);
 try{
  const expected=Deno.env.get("INVITATION_CODE");
  const url=Deno.env.get("SUPABASE_URL");
  const serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey=Deno.env.get("SUPABASE_ANON_KEY");
  if(!expected||!url||!serviceKey||!anonKey)return json({message:"Server configuration error."},500);
  const body=await req.json();const code=body?.code;const password=body?.password;
  if(typeof code!=="string"||code.length>200||typeof password!=="string"||password.length<8||password.length>128)return json({message:"Invalid access details."},400);
  if(code!==expected)return json({message:"Incorrect invitation code."},401);
  // Internal identity: SEU does not need to know or provide an email address.
  const internalEmail="seu-player@btp.invalid";
  const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const auth=createClient(url,anonKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:usersData,error:listError}=await admin.auth.admin.listUsers({page:1,perPage:1000});
  if(listError)throw listError;
  let player=usersData.users.find(u=>u.email===internalEmail);
  if(!player){
   const {data,error:createError}=await admin.auth.admin.createUser({email:internalEmail,password,email_confirm:true,user_metadata:{display_name:"SEU",account_type:"player"}});
   if(createError)throw createError;player=data.user;
   const {error:profileError}=await admin.from("profiles").upsert({id:player.id,display_name:"SEU",role:"player",birth_date:"2008-03-08",nationality:"Colombian"},{onConflict:"id"});
   if(profileError)throw profileError;
   const {error:progressError}=await admin.from("player_progress").upsert({user_id:player.id,progress_data:{completed_chapters:[],memories:[],achievements:[],decisions:[]}},{onConflict:"user_id"});
   if(progressError)throw progressError;
  }
  const {data:sessionData,error:signInError}=await auth.auth.signInWithPassword({email:internalEmail,password});
  if(signInError)return json({message:"Incorrect password. If this is your first visit, create your account using a new password."},401);
  return json({session:sessionData.session});
 }catch(err){console.error("player-auth error",err);return json({message:"The account service is temporarily unavailable."},500);}
});
