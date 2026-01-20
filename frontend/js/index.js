/* =====================================================
   GLOBAL SAFE INIT
===================================================== */
document.addEventListener("DOMContentLoaded", () => {

  /* =====================================================
     SAFE BACKGROUND CANVAS
  ===================================================== */

  const canvas = document.getElementById("bgCanvas");
  let ctx = null;

  if (canvas) {
    ctx = canvas.getContext("2d");

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = document.body.scrollHeight;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    /* ======================
       AI + ROBOT PARTICLES
    ====================== */

    const PARTICLE_COUNT = 190;
    const ICON_RATIO = 0.35;
    const ICONS = ["🤖", "🧠", "⬡", "⛓"];
    const particles = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const isIcon = Math.random() < ICON_RATIO;

      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: isIcon ? 14 : Math.random() * 2 + 1,
        speedY: Math.random() * 0.15 + 0.05,
        speedX: (Math.random() - 0.5) * 0.05,
        opacity: isIcon ? 0.16 : Math.random() * 0.12 + 0.05,
        type: isIcon ? "icon" : "dot",
        icon: isIcon ? ICONS[Math.floor(Math.random() * ICONS.length)] : null
      });
    }

    function drawParticle(p) {
      ctx.globalAlpha = p.opacity;

      if (p.type === "dot") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "#6ee7ff";
        ctx.fill();
      } else {
        ctx.font = `${p.size}px system-ui`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(p.icon, p.x, p.y);
      }
    }

    function animateParticles() {
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        drawParticle(p);

        p.y -= p.speedY;
        p.x += p.speedX;

        if (p.y < -50) {
          p.y = canvas.height + 50;
          p.x = Math.random() * canvas.width;
        }

        if (p.x < -50) p.x = canvas.width + 50;
        if (p.x > canvas.width + 50) p.x = -50;
      });

      ctx.globalAlpha = 1;
      requestAnimationFrame(animateParticles);
    }

    animateParticles();
  }

  /* =====================================================
     PILL TYPING ANIMATION (SINGLE, FIXED)
  ===================================================== */

  const pillSelectors =
    ".pill, .features-pill, .ai-tag, .cap-pill, .wp-pill";

  const pills = document.querySelectorAll(pillSelectors);

  if (pills.length) {
    const pillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const pill = entry.target;
          observer.unobserve(pill);

          const text = pill.textContent.trim();
          pill.textContent = "";

          const cursor = document.createElement("span");
          cursor.className = "typing-cursor";
          cursor.textContent = "|";
          pill.appendChild(cursor);

          let i = 0;

          const interval = setInterval(() => {
            if (i < text.length) {
              cursor.insertAdjacentText("beforebegin", text[i]);
              i++;
            } else {
              clearInterval(interval);
              cursor.remove();
            }
          }, 45);
        });
      },
      { threshold: 0.6 }
    );

    pills.forEach(pill => pillObserver.observe(pill));
  }

  /* =====================================================
     COUNTDOWN TIMER
  ===================================================== */

  /* =====================================================
   COUNTDOWN TIMER - 7 DAYS FIXED
===================================================== */

function startFixedCountdown() {
  // وقت الانتهاء الثابت: 7 أيام من تاريخ محدد
  // قم بتغيير التاريخ هنا حسب احتياجاتك
  const FIXED_END_DATE = new Date('2026-01-28T20:00:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = FIXED_END_DATE - now;
    
    // إذا انتهى الوقت، إظهار 0
    if (distance < 0) {
      document.getElementById('d').textContent = '00';
      document.getElementById('h').textContent = '00';
      document.getElementById('m').textContent = '00';
      document.getElementById('s').textContent = '00';
      
      // تحديث نص العرض إذا انتهى
      const pillElement = document.querySelector('.pill');
      if (pillElement) {
        pillElement.textContent = 'Pre-Sale Ended · Thank You';
        pillElement.style.backgroundColor = '#ff4757';
      }
      return;
    }
    
    // حساب الأيام، الساعات، الدقائق، الثواني
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    
    // عرض القيم مع إضافة صفر أمام الأرقام المفردة
    document.getElementById('d').textContent = days.toString().padStart(2, '0');
    document.getElementById('h').textContent = hours.toString().padStart(2, '0');
    document.getElementById('m').textContent = minutes.toString().padStart(2, '0');
    document.getElementById('s').textContent = seconds.toString().padStart(2, '0');
  }
  
  // تحديث العد كل ثانية
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// بدء العد التنازلي
startFixedCountdown();

  /* =====================================================
     STATS COUNTING ANIMATION
  ===================================================== */

  const statsSection = document.querySelector('.stats');
  const statNumbers = document.querySelectorAll('.stat-number');

  if (statsSection && statNumbers.length) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          statNumbers.forEach(stat => {
            const target = parseFloat(stat.getAttribute('data-target'));
            const originalText = stat.textContent;
            const isPercentage = originalText.includes('%');
            const hasK = originalText.includes('K+');
            const hasM = originalText.includes('M+') || originalText.includes('M');

            animateCount(stat, target, 2000, () => {
              // Format the final display
              if (hasM && target >= 1000000) {
                stat.textContent = (target / 1000000).toFixed(0) + 'M' + (originalText.includes('+') ? '+' : '');
              } else if (hasK && target >= 1000) {
                stat.textContent = (target / 1000).toFixed(0) + 'K' + (originalText.includes('+') ? '+' : '');
              } else if (isPercentage) {
                stat.textContent = target.toFixed(1) + '%';
              } else {
                stat.textContent = target.toLocaleString();
              }
            });
          });
          statsObserver.unobserve(statsSection);
        }
      });
    }, { threshold: 0.5 });

    statsObserver.observe(statsSection);
  }

  function animateCount(element, target, duration, callback) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = start + (target - start) * easeOutQuart;

      // Format display during animation
      const originalText = element.textContent;
      const isPercentage = originalText.includes('%');
      const hasK = originalText.includes('K+');
      const hasM = originalText.includes('M+') || originalText.includes('M');

      if (hasM && target >= 1000000) {
        element.textContent = (current / 1000000).toFixed(1) + 'M' + (originalText.includes('+') ? '+' : '');
      } else if (hasK && target >= 1000) {
        element.textContent = (current / 1000).toFixed(1) + 'K' + (originalText.includes('+') ? '+' : '');
      } else if (isPercentage) {
        element.textContent = current.toFixed(1) + '%';
      } else {
        element.textContent = Math.floor(current).toLocaleString();
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        if (callback) callback();
      }
    }

    requestAnimationFrame(update);
  }

  /* =====================================================
     PREMIUM PARALLAX FLOAT TILES
  ===================================================== */

  const tiles = document.querySelectorAll(".float-tile");

  window.addEventListener("mousemove", e => {
    const x = (e.clientX / window.innerWidth - 0.5) * 30;
    const y = (e.clientY / window.innerHeight - 0.5) * 30;

    tiles.forEach((tile, i) => {
      tile.style.transform =
        `translate(${x * (i + 1) * 0.35}px, ${y * (i + 1) * 0.35}px)`;
    });
  });

});
