(function(){
  var r=document.documentElement,s=null;
  try{s=localStorage.getItem("theme")}catch(e){}
  r.dataset.theme=s||(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
  document.addEventListener("DOMContentLoaded",function(){
    var b=document.createElement("button");b.className="icon-btn";b.type="button";
    function paint(){var l=r.dataset.theme==="light";b.textContent=l?"\u263E":"\u2600";b.setAttribute("aria-label",l?"Tungi rejim":"Kunduzgi rejim")}
    b.onclick=function(){r.dataset.theme=r.dataset.theme==="light"?"dark":"light";try{localStorage.setItem("theme",r.dataset.theme)}catch(e){}paint()};
    paint();
    var t=document.querySelector(".top nav")||document.querySelector(".top");if(t)t.appendChild(b);
    var f=document.createElement("a");f.className="fab";f.href="https://t.me/Alisher_Developer";f.target="_blank";f.rel="noopener";f.textContent="Yordam";document.body.appendChild(f);
  });
})();