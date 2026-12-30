// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The sun goes over the table while the plates arrive
  const mix = (a, b, t) => "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join() + ")", SK = [[143, 214, 240], [160, 214, 232], [255, 176, 112], [22, 38, 78]], SE = [[47, 134, 160], [47, 134, 160], [196, 110, 104], [16, 30, 62]], TK = [0, 0.4, 0.62, 0.84];
  function scene(p) {
    let i = 0; while (i < 2 && p > TK[i + 1]) i++; const t = part(p, TK[i], TK[i + 1]); $("sk").setAttribute("fill", mix(SK[i], SK[i + 1], t)); $("se").setAttribute("fill", mix(SE[i], SE[i + 1], t));
    const s = Math.min(1, p / 0.72), sx = 210 + s * 180, sy = 130 + s * s * 230; $("su").setAttribute("cx", sx); $("su").setAttribute("cy", sy); $("su").setAttribute("fill", mix([255, 236, 140], [255, 96, 60], part(p, 0.35, 0.65))); $("gl").setAttribute("transform", `translate(${sx} 0)`); $("gl").style.opacity = 0.5 * (1 - part(p, 0.66, 0.76));
    const n = part(p, 0.68, 0.84); $("st").style.opacity = n; $("nt").style.opacity = n * 0.34; [...$("li").children].forEach((c, k) => c.setAttribute("fill", p > 0.74 + k * 0.012 ? "#ffd84d" : "#5d6f76"));
    [[0, 60, 440], [0.12, 176, 450], [0.27, 300, 456], [0.52, 424, 456], [0.8, 540, 444]].forEach(([a, x, y], k) => { const u = k ? part(p, a, a + 0.07) : 1; $("g" + k).style.opacity = u; $("g" + k).setAttribute("transform", `translate(${x} ${y - (1 - u) * 90}) scale(${1.12 + Math.sin(u * Math.PI) * 0.12})`); });
    ["q1", "q2", "q3"].forEach((k, j) => { const u = part(p, [0, 0, 0.18][j], [0.001, 0.001, 0.26][j]), z = j === 1 ? part(p, 0.78, 0.86) : 0; $(k).setAttribute("transform", `translate(${(1 - u) * 180} 0)`); $(k + "h").setAttribute("transform", j === 1 ? `translate(0 ${z * 62}) rotate(${z * 74} 300 300)` : `rotate(${Math.sin(p * 46 + j * 2) * 6} ${j ? 480 : 120} 310)`); });
    $("zz").style.opacity = part(p, 0.87, 0.92); $("zz").setAttribute("transform", `translate(0 ${Math.sin(p * 80) * 6})`); const m = Math.round((13 + p * 9.4) * 60 / 5) * 5; $("ti").textContent = Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
  }
  const AT = [0, 0.26, 0.5, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
