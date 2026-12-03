# Motion recipes

All with the Web Animations API (`el.animate`), no library. Values are the tested ones from the Mainmast build.

## Easings

| Name | Curve | Use |
|---|---|---|
| pop | `cubic-bezier(.3,1.35,.5,1)` | something appears and overshoots (a round, a badge) |
| snap | `cubic-bezier(.3,1.7,.5,1)` | a switch knob, a small fast thing |
| flick | `cubic-bezier(.3,1.3,.5,1)` | the accent flicking into place |
| out | `cubic-bezier(.2,.7,.2,1)` | content arriving and settling |
| inout | `cubic-bezier(.65,0,.2,1)` | travel from one place to another (handoff, slides) |
| fall | `cubic-bezier(.6,0,1,.7)` | accelerating into an impact |

Never use plain `ease-in-out` for anything that should feel physical.

## Keyframes

```js
// an accent (flag, dot, underline) flicking into place: overshoots, wobbles, settles
var FLICK = [{transform:'scaleX(0)'},
  {transform:'scaleX(1.22) skewY(-8deg)', offset:.45},
  {transform:'scaleX(.9) skewY(5deg)', offset:.65},
  {transform:'scaleX(1.05) skewY(-2deg)', offset:.82},
  {transform:'none'}];               // 700 ms, flick easing

// a flag fluttering after it lands (also on hover of the nav logo)
var FLUTTER = [{transform:'none'},
  {transform:'scaleX(.84) skewY(7deg)', offset:.3},
  {transform:'scaleX(1.1) skewY(-6deg)', offset:.7},
  {transform:'none'}];               // 460 ms, ease-in-out

// squash on impact
el.animate([{transform:'scale(1.05,.9)'},{transform:'scale(.985,1.03)', offset:.45},{transform:'scale(1)'}],
  {duration:380, easing:'ease-out'});

// shake: amplitude a in px, decays
function shake(el, a){ el.animate([{transform:'translate(0,0)'},
  {transform:'translate(' + a + 'px,' + (-a*.6) + 'px)'},
  {transform:'translate(' + (-a*.7) + 'px,' + (a*.5) + 'px)'},
  {transform:'translate(' + (a*.4) + 'px,' + (a*.3) + 'px)'},
  {transform:'translate(' + (-a*.2) + 'px,0)'},
  {transform:'translate(0,0)'}], {duration:300, easing:'ease-out'}); }

// ripple through the letters from an impact point (index c)
function ripple(glyphs, amp, c){ glyphs.forEach(function(g, i){ g.animate([
  {transform:'translateY(0)'},{transform:'translateY(' + amp + 'px)', offset:.35},
  {transform:'translateY(' + (-amp*.35) + 'px)', offset:.7},{transform:'translateY(0)'}],
  {duration:380, delay:Math.abs(i - c)*26, easing:'ease-out'}); }); }

// travel along an arc (lift in px) instead of a straight line: reads as thrown, not slid
function arc(a, b, lift, n){ var k = []; for (var i = 0; i <= n; i++){ var p = i/n;
  k.push({transform:'translate(' + (a.x + (b.x - a.x)*p) + 'px,' + (a.y + (b.y - a.y)*p - Math.sin(p*Math.PI)*lift) + 'px) scale(' + (a.s + (b.s - a.s)*p) + ')', offset:p}); }
  return k; }      // 12 steps, 700 ms, inout easing
```

## A real spring (when the answer must depend on the force)

```js
// stiffness 560, damping 13, 4 substeps per frame, dt capped at 32 ms
function loop(now){
  var dt = Math.min(.032, (now - last)/1000), h = dt/4; last = now;
  for (var i = 0; i < 4; i++){
    v.x += (-560*p.x - 13*v.x)*h; v.y += (-560*p.y - 13*v.y)*h;
    p.x += v.x*h; p.y += v.y*h;
    if (!hit && p.x*dir.x + p.y*dir.y <= 0){ hit = true; /* the hit, scaled by the pull */ }
  }
  draw();
  if (Math.hypot(p.x, p.y) < .6 && Math.abs(v.x) + Math.abs(v.y) < 9) return settle();
  requestAnimationFrame(loop);
}
```

Rubber-band resistance for a drag of length `l`: move `RB*(1 - Math.exp(-l/RB))`, `RB = 460`.

## Press and release (any button)

```js
el.addEventListener('pointerdown', () => { tick(); vibrate(8);
  el.animate({transform:['scale(1)','scale(.94)']}, {duration:150, easing:'ease-out', fill:'forwards'}); });
el.addEventListener('pointerup', () =>
  el.animate({transform:['scale(.94)','scale(1.05)','scale(1)']}, {duration:240, easing:'ease-out', fill:'forwards'}));
```

## Panel that opens with weight

```js
var h = el.getBoundingClientRect().height;
el.animate([{height:'0px', opacity:0},{height:h*1.03 + 'px', opacity:1, offset:.7},{height:h + 'px', opacity:1}],
  {duration:460, easing:'cubic-bezier(.2,.7,.2,1)'});   // overflow hidden during it
```

## Two-beat timing

Heavy, then light: the main hit, then 400 to 500 ms later a smaller, higher answer (the accent). Then 1.0 to 1.2 s of stillness before the handoff, so the finished logo is seen whole.

## Reduced motion

Check `matchMedia('(prefers-reduced-motion: reduce)')` once. If set: skip the opening entirely (the still page is the opening), remove hover flutters and transitions. Do not just shorten durations.
