/* GO:OD AM conversion helpers.
   1) Free three mornings form: any <form data-gdfree> posts to the MailerLite form for the
      chosen edition, then shows that edition's PDF. First name is optional.
   2) Mobile buy bar: #gdbar slides up on phones when the reader scrolls back up (hidden while scrolling down), and steps aside whenever a
      [data-hidebar] block (free form, price cards) is on screen so it never covers them. */
(function(){
  "use strict";
  var ML = {
    ft: { action:"https://assets.mailerlite.com/jsonp/2795481/forms/204123594018522707/subscribe", pdf:"/assets/free-first-three-mornings.pdf?v=4" },
    tk: { action:"https://assets.mailerlite.com/jsonp/2795481/forms/205593056329598509/subscribe", pdf:"/assets/tanakh-free-three-mornings.pdf?v=6" },
    ma: { action:"https://assets.mailerlite.com/jsonp/2795481/forms/205569421585941666/subscribe", pdf:"/man-alive/man-alive-chapter-1.pdf" }
  };

  Array.prototype.forEach.call(document.querySelectorAll("form[data-gdfree]"), function(form){
    var card = form.closest(".gd-card") || form.parentNode;
    var err = form.querySelector(".gd-err");
    var edInputs = form.querySelectorAll('input[name="gd-ed"]');
    function edition(){
      var fixed = form.getAttribute("data-gdfree");
      if (fixed === "ft" || fixed === "tk" || fixed === "ma") return fixed;
      for (var i=0;i<edInputs.length;i++) if (edInputs[i].checked) return edInputs[i].value;
      return "ft";
    }
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var nameEl = form.querySelector('input[name="name"]'), emailEl = form.querySelector('input[name="email"]');
      var name = nameEl ? nameEl.value.trim() : "", email = emailEl.value.trim();
      if (err) err.textContent = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (err) err.textContent = "Add a valid email address, like name@example.com."; emailEl.focus(); return; }
      var ed = ML[edition()];
      var fd = new FormData();
      if (name) fd.append("fields[name]", name);
      fd.append("fields[email]", email);
      fd.append("ml-submit", "1");
      fd.append("anticsrf", "true");
      try { fetch(ed.action, { method:"POST", body:fd, mode:"no-cors" }); } catch(x) {}
      var done = card.querySelector(".gd-done");
      if (done) {
        var ready = edition() === "ma" ? "Chapter 1 is open" : "Your mornings are ready";
        var t = done.querySelector(".gd-done-title"); if (t) t.textContent = name ? ready + ", " + name + "." : ready + ".";
        var pt = done.querySelector(".gd-pdf"); if (pt && pt.getAttribute("data-" + edition())) pt.textContent = pt.getAttribute("data-" + edition());
        var a = done.querySelector(".gd-pdf"); if (a) a.href = ed.pdf;
        var more = done.querySelector(".gd-more");
        if (more && more.getAttribute("data-" + edition())) more.href = more.getAttribute("data-" + edition());
      }
      card.classList.add("gd-sent");
    });
  });

  /* Edition switch on the shared free form */
  Array.prototype.forEach.call(document.querySelectorAll('input[name="gd-ed"]'), function(r){
    r.addEventListener("change", function(){
      var f = r.closest("form"); if (!f) return;
      f.setAttribute("data-ed-now", r.value);
      var list = f.closest(".gd-card").parentNode.querySelectorAll("[data-ed-show]");
      Array.prototype.forEach.call(list, function(el){ el.hidden = el.getAttribute("data-ed-show") !== r.value; });
      Array.prototype.forEach.call(f.closest(".gd-card").parentNode.parentNode.querySelectorAll("[data-ft][data-ma]:not(a)"), function(el){ el.textContent = el.getAttribute("data-" + r.value) || el.getAttribute("data-ft"); });
    });
  });

  /* Mobile buy bar */
  var bar = document.getElementById("gdbar");
  if (bar) {
    document.body.classList.add("gd-hasbar");
    var blockers = document.querySelectorAll("[data-hidebar]");
    var visible = {};
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){ visible[en.target.__gdid] = en.isIntersecting; });
        update();
      }, { rootMargin: "0px 0px -60px 0px" });
      Array.prototype.forEach.call(blockers, function(b, i){ b.__gdid = i; io.observe(b); });
    }
    function blocked(){ for (var k in visible) if (visible[k]) return true; return false; }
    var lastY = window.scrollY, upward = false;
    function update(){
      var y = window.scrollY, dy = y - lastY;
      if (dy > 6) upward = false; else if (dy < -6) upward = true;
      lastY = y;
      /* Out of the way while reading down; back the moment they scroll up to look for it. */
      var show = upward && y > Math.min(520, window.innerHeight * 0.7) && !blocked();
      bar.classList.toggle("on", show);
      bar.setAttribute("aria-hidden", show ? "false" : "true");
    }
    window.addEventListener("scroll", update, { passive:true });
    window.addEventListener("resize", update);
    update();
  }
})();
