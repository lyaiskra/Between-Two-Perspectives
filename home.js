(() => {
  "use strict";
  const SUPABASE_URL = "https://vqjtuxhrcbjcgbjwtvro.supabase.co";
  const SUPABASE_KEY = "sb_publishable_6lJtqUgFPsRB52U79nS1tw_c0T6g09V";
  const previewMode = new URLSearchParams(location.search).get("preview") === "1";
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
  // Preview deliberately does not initialize Supabase or touch player data.
  const client = !previewMode && window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  if (previewMode) {
    document.body.classList.add("preview-mode");
    document.getElementById("preview-banner")?.classList.remove("is-hidden");
    logoutButton?.classList.add("is-hidden");
    if (profileStatus) profileStatus.textContent = "Preview only — this is not SEU’s saved account.";
  }
  function revealHome(){ introScreen.classList.add("is-hidden"); homeScreen.classList.remove("is-hidden"); }
  acceptButton.addEventListener("click",()=>{ if (!previewMode) { try { localStorage.setItem(ACCEPTED_KEY,"yes"); } catch(e) { console.warn(e); } } revealHome(); });
  document.querySelectorAll("[data-note]").forEach(b=>b.addEventListener("click",()=>{homeHint.textContent=b.dataset.note;}));
  if (!previewMode) { try { if(localStorage.getItem(ACCEPTED_KEY)==="yes") revealHome(); } catch {} }
  async function loadProgress(){
    if (previewMode) {
      document.getElementById("chapter-count").textContent="0"; document.getElementById("memory-count").textContent="0"; document.getElementById("achievement-count").textContent="0";
      document.getElementById("profile-progress-text").textContent="Demo profile — chapters and memories will appear here as the story is built."; return;
    }
    if(!client)return; const {data:{user}}=await client.auth.getUser();
    if(!user){location.replace(new URL("./index.html",location.href).href);return;}
    const {data,error}=await client.from("player_progress").select("progress_data,current_chapter,current_checkpoint").eq("user_id",user.id).maybeSingle();
    if(error){console.warn("Progress could not be loaded",error);profileStatus.textContent="Progress is temporarily unavailable.";return;}
    const d=data?.progress_data||{}; document.getElementById("chapter-count").textContent=String((d.completed_chapters||[]).length); document.getElementById("memory-count").textContent=String((d.memories||[]).length); document.getElementById("achievement-count").textContent=String((d.achievements||[]).length);
    if(data?.current_chapter)document.getElementById("profile-progress-text").textContent=`Current chapter: ${data.current_chapter}`;
  }
  function showProfile(){backdrop?.classList.remove("is-hidden");backdrop?.setAttribute("aria-hidden","false");loadProgress().catch(console.warn);closeProfile?.focus();}
  function hideProfile(){backdrop?.classList.add("is-hidden");backdrop?.setAttribute("aria-hidden","true");openProfile?.focus();}
  openProfile?.addEventListener("click",showProfile); closeProfile?.addEventListener("click",hideProfile); backdrop?.addEventListener("click",e=>{if(e.target===backdrop)hideProfile();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!backdrop?.classList.contains("is-hidden"))hideProfile();});
  logoutButton?.addEventListener("click",async()=>{if(previewMode)return;logoutButton.disabled=true;logoutButton.textContent="SIGNING OUT...";if(client)await client.auth.signOut();location.replace(new URL("./index.html",location.href).href);});
  if (!previewMode) loadProgress().catch(console.warn);
})();
