document.addEventListener("DOMContentLoaded", function () {
  const slides = document.getElementById("slides");
  if (!slides) return;

  const total = slides.children.length;
  const dotsBox = document.getElementById("dots");
  let current = 0;
  let timer;

  for (let i = 0; i < total; i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "dot";
    dot.setAttribute("aria-label", "Go to slide " + (i + 1));
    dot.addEventListener("click", function () { goTo(i); });
    dotsBox.appendChild(dot);
  }

  function goTo(n) {
    current = (n + total) % total;                      
    slides.style.transform = "translateX(-" + current * 100 + "%)";
    for (let i = 0; i < total; i++) {
      dotsBox.children[i].classList.toggle("active", i === current);
    }
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(function () { goTo(current + 1); }, 5000);
  }
  function stopAuto() { clearInterval(timer); }

  document.getElementById("prev").addEventListener("click", function () { goTo(current - 1); startAuto(); });
  document.getElementById("next").addEventListener("click", function () { goTo(current + 1); startAuto(); });

  const slider = document.querySelector(".slider");
  slider.addEventListener("mouseenter", stopAuto);
  slider.addEventListener("mouseleave", startAuto);

  goTo(0);
  startAuto();
});

