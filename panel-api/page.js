(function(){
  var root=document.documentElement;
  var legacySection=window.location.hash.slice(1);
  var directoryLinks=document.querySelectorAll(".connector-directory [data-connector-section]");
  var legacyLink=Array.from(directoryLinks).find(function(link){
    return link.dataset.connectorSection===legacySection;
  });
  if(legacyLink){window.location.replace(legacyLink.href);return;}
  var KEY="faxima-theme";
  try{
    var saved=localStorage.getItem(KEY);
    if(saved){root.setAttribute("data-theme",saved);}
    else if(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches){root.setAttribute("data-theme","dark");}
  }catch(e){}
  var tBtn=document.getElementById("themeBtn");
  if(tBtn){tBtn.addEventListener("click",function(){
    var next=root.getAttribute("data-theme")==="dark"?"light":"dark";
    root.setAttribute("data-theme",next);
    try{localStorage.setItem(KEY,next);}catch(e){}
  });}

  var body=document.body,menuBtn=document.getElementById("menuBtn"),overlay=document.getElementById("overlay");
  function closeNav(){body.classList.remove("nav-open");if(menuBtn)menuBtn.setAttribute("aria-expanded","false");}
  function openNav(){body.classList.add("nav-open");if(menuBtn)menuBtn.setAttribute("aria-expanded","true");}
  if(menuBtn){menuBtn.addEventListener("click",function(){body.classList.contains("nav-open")?closeNav():openNav();});}
  if(overlay){overlay.addEventListener("click",closeNav);}
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closeNav();});
  window.matchMedia("(max-width:980px)").addEventListener("change",function(event){
    if(!event.matches){closeNav();}
  });

  var links=Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  links.forEach(function(a){a.addEventListener("click",function(){if(window.innerWidth<=980)closeNav();});});

  document.querySelectorAll(".tablewrap").forEach(function(wrapper){
    var table=wrapper.querySelector("table");
    var headers=table.querySelectorAll("thead th");
    var isRecordTable=headers.length>=4||Boolean(wrapper.closest("#errors, #configs"));
    table.setAttribute("role","table");
    table.querySelectorAll("thead, tbody").forEach(function(group){group.setAttribute("role","rowgroup");});
    table.querySelectorAll("tr").forEach(function(row){row.setAttribute("role","row");});
    headers.forEach(function(header){
      header.scope="col";
      header.setAttribute("role","columnheader");
    });
    table.querySelectorAll("tbody tr").forEach(function(row){
      Array.from(row.cells).forEach(function(cell,index){
        var label=document.createElement("span"),value=document.createElement("div");
        label.className="table-cell-label";
        value.className="table-cell-value";
        label.setAttribute("aria-hidden","true");
        label.textContent=headers[index].textContent.trim();
        while(cell.firstChild){value.appendChild(cell.firstChild);}
        cell.append(label,value);
        cell.setAttribute("role",index===0?"rowheader":"cell");
      });
    });
    wrapper.classList.add(isRecordTable?"is-records":"is-adaptive");
  });

  document.querySelectorAll(".copy:not(.copy-prompt)").forEach(function(btn){
    btn.addEventListener("click",function(){
      var code=btn.closest(".codeblock").querySelector("code");
      var txt=code?code.textContent:"";
      var done=function(){var o=btn.textContent;btn.textContent="کپی شد";btn.classList.add("done");setTimeout(function(){btn.textContent=o;btn.classList.remove("done");},1600);};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done).catch(function(){});}
      else{try{var t=document.createElement("textarea");t.value=txt;document.body.appendChild(t);t.select();document.execCommand("copy");document.body.removeChild(t);done();}catch(e){}}
    });
  });

  var pBtn=document.getElementById("copyPromptBtn"),pPre=document.getElementById("aiPromptText"),pStatus=document.getElementById("copyPromptStatus");
  if(pBtn&&pPre){
    var pLabel=pBtn.textContent;
    var pForm=document.getElementById("aiPromptForm"),pCode=pPre.querySelector("code");
    var pReset=document.getElementById("resetPromptBtn"),pProgress=document.getElementById("promptProgress");
    if(pForm&&pCode&&pReset&&pProgress){
      var pTemplate=pCode.textContent;
      var pFields=Array.from(pForm.querySelectorAll("[data-prompt-placeholder]"));
      var pNumber=new Intl.NumberFormat("fa-IR");
      var pUpdate=function(){
        var replacements=new Map();
        pFields.forEach(function(field){
          var value=field.value.trim();
          if(value&&field.hasAttribute("data-prompt-api-base")){
            try{
              var address=new URL(value);
              if(address.protocol==="https:"&&!address.username&&!address.password&&!/[?#]/.test(value)){
                value=value.replace(/\/+$/,"").replace(/\/v1$/i,"")+"/v1";
              }
            }catch(e){}
          }
          if(value){replacements.set(field.dataset.promptPlaceholder,value);}
        });
        pCode.textContent=pTemplate.replace(/\[[^\]\n]+\]/g,function(token){
          return replacements.get(token)||token;
        });
        pProgress.textContent=replacements.size===pFields.length
          ?"همهٔ اطلاعات وارد شده است."
          :pNumber.format(replacements.size)+" از "+pNumber.format(pFields.length)+" مورد وارد شده";
        pReset.disabled=replacements.size===0;
        if(pStatus){pStatus.textContent="";}
      };
      pForm.addEventListener("input",pUpdate);
      pForm.addEventListener("submit",function(event){event.preventDefault();});
      pReset.addEventListener("click",function(){
        pForm.reset();
        pUpdate();
        pFields[0].focus();
      });
      pUpdate();
      pForm.hidden=false;
    }
    var pSay=function(msg,ok){
      if(pStatus){pStatus.textContent=msg;}
      if(ok){pBtn.textContent="کپی شد";pBtn.classList.add("done");setTimeout(function(){pBtn.textContent=pLabel;pBtn.classList.remove("done");},2000);}
      else{pBtn.textContent=pLabel;pBtn.classList.remove("done");}
    };
    var pSelect=function(){
      try{var r=document.createRange();r.selectNodeContents(pPre);var s=window.getSelection();s.removeAllRanges();s.addRange(r);pPre.focus();}catch(e){}
    };
    var pLegacy=function(txt){
      try{
        var t=document.createElement("textarea");
        t.value=txt;t.setAttribute("readonly","");t.style.position="fixed";t.style.top="-1000px";t.style.opacity="0";
        document.body.appendChild(t);t.select();t.setSelectionRange(0,txt.length);
        var ok=document.execCommand("copy");document.body.removeChild(t);return ok;
      }catch(e){return false;}
    };
    pBtn.addEventListener("click",function(){
      var txt=pPre.textContent;
      var fallback=function(){
        if(pLegacy(txt)){pSay("پرامپت با حفظ خطوط در کلیپ‌بورد کپی شد.",true);return;}
        pSelect();
        pSay("کپی خودکار ممکن نشد؛ متن پرامپت انتخاب شد. آن را با Ctrl+C یا گزینهٔ Copy کپی کنید.",false);
      };
      if(navigator.clipboard&&window.isSecureContext){
        navigator.clipboard.writeText(txt).then(function(){pSay("پرامپت با حفظ خطوط در کلیپ‌بورد کپی شد.",true);},fallback);
      }else{fallback();}
    });
  }

  document.querySelectorAll(".acc").forEach(function(acc){
    acc.addEventListener("toggle",function(){
      if(!acc.open)return;
      var parent=acc.parentElement;
      parent.querySelectorAll(":scope > .acc").forEach(function(other){
        if(other!==acc&&other.open)other.open=false;
      });
    });
  });
})();
