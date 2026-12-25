// ═══ MENU ═══
// Runs right after the menu. Without this file the menu simply stays open:
// the "js" class, which turns it into a button, is added last.
(function(){
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if(!nav || !toggle || !links) return;

  function setOpen(open){
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  const isOpen = ()=> links.classList.contains('open');

  toggle.addEventListener('click', ()=> setOpen(!isOpen()));
  links.addEventListener('click', e=>{ if(e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e=>{
    if(e.key === 'Escape' && isOpen()){ setOpen(false); toggle.focus(); }
  });
  // An open panel must not cover the element that has keyboard focus.
  nav.addEventListener('focusout', e=>{
    if(e.relatedTarget && !nav.contains(e.relatedTarget)) setOpen(false);
  });

  const onScroll = ()=> nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  nav.classList.add('js');
})();
