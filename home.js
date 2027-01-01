(() => {
  "use strict";
  const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";
  const SUPABASE_KEY = "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";
  const introScreen = document.getElementById("intro-screen");
  const homeScreen = document.getElementById("home-screen");
  const acceptButton = document.getElementById("accept-seu");
  const homeHint = document.getElementById("home-hint");
  const openProfile = document.getElementById("open-profile");
  const backdrop = document.getElementById("profile-backdrop");
  const closeProfile = document.getElementById("close-profile");
  const logoutButton = document.getElementById("player-logout");
  const profileStatus = document.getElementById("profile-status");
  const ACCEPTED_KEY = "btp_seu_character_accepted";
  if (!introScreen || !homeScreen || !acceptButton || !homeHint) return;
  const client = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  function revealHome(){ introScreen.classList.add("is-hidden"); homeScreen.classList.remove("is-hidden"); }
  acceptButton.addEventListener("click",()=>{try{localStorage.setItem(ACCEPTED_KEY,"yes");}catch(e){console.warn(e);}revealHome();});
  document.querySelectorAll("[data-note]").forEach(b=>b.addEventListener("click",()=>{homeHint.textContent=b.dataset.note;}));
  try{if(localStorage.getItem(ACCEPTED_KEY)==="yes")revealHome();}catch{}
  async function loadProgress(){
    if(!client)return;
    const {data:{user}}=await client.auth.getUser();
    if(!user){location.replace(new URL("./index.html",location.href).href);return;}
    const {data,error}=await client.from("player_progress").select("progress_data,current_chapter,current_checkpoint").eq("user_id",user.id).maybeSingle();
    if(error){console.warn("Progress could not be loaded",error);profileStatus.textContent="Progress is temporarily unavailable.";return;}
    const d=data?.progress_data||{};
    document.getElementById("chapter-count").textContent=String((d.completed_chapters||[]).length);
    document.getElementById("memory-count").textContent=String((d.memories||[]).length);
    document.getElementById("achievement-count").textContent=String((d.achievements||[]).length);
    if(data?.current_chapter)document.getElementById("profile-progress-text").textContent=`Current chapter: ${data.current_chapter}`;
  }
  function showProfile(){backdrop?.classList.remove("is-hidden");backdrop?.setAttribute("aria-hidden","false");loadProgress().catch(console.warn);closeProfile?.focus();}
  function hideProfile(){backdrop?.classList.add("is-hidden");backdrop?.setAttribute("aria-hidden","true");openProfile?.focus();}
  openProfile?.addEventListener("click",showProfile);closeProfile?.addEventListener("click",hideProfile);
  backdrop?.addEventListener("click",e=>{if(e.target===backdrop)hideProfile();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!backdrop?.classList.contains("is-hidden"))hideProfile();});
  logoutButton?.addEventListener("click",async()=>{logoutButton.disabled=true;logoutButton.textContent="SIGNING OUT...";if(client)await client.auth.signOut();location.replace(new URL("./index.html",location.href).href);});
})();
